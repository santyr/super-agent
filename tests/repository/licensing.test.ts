import { createHash } from "node:crypto";
import {
  glob,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  symlink,
  writeFile
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from "node:path";

import { describe, expect, it } from "vitest";

const APACHE_2_LICENSE_SHA256 = "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30";

const SUPERPOWERS_MIT_NOTICE = `MIT License

Copyright (c) 2025 Jesse Vincent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

interface PackageManifest {
  license?: string;
  name?: string;
}

async function readManifest(path: string): Promise<PackageManifest> {
  return JSON.parse(await readFile(path, "utf8")) as PackageManifest;
}

function parseWorkspacePatterns(source: string): string[] {
  const patterns: string[] = [];
  let packagesIndent: number | undefined;

  for (const line of source.split(/\r?\n/u)) {
    const packagesMatch = /^(\s*)packages\s*:\s*(?:#.*)?$/u.exec(line);
    if (packagesMatch) {
      packagesIndent = packagesMatch[1]?.length ?? 0;
      continue;
    }

    if (packagesIndent === undefined || /^\s*(?:#.*)?$/u.test(line)) {
      continue;
    }

    const indent = /^\s*/u.exec(line)?.[0].length ?? 0;
    if (indent <= packagesIndent) {
      break;
    }

    const item = /^\s*-\s*(?:"([^"]+)"|'([^']+)'|([^#]+?))\s*(?:#.*)?$/u.exec(line);
    if (!item) {
      throw new Error(`Unsupported pnpm workspace entry: ${line.trim()}`);
    }
    patterns.push((item[1] ?? item[2] ?? item[3] ?? "").trim());
  }

  if (patterns.length === 0) {
    throw new Error("pnpm-workspace.yaml must declare at least one package pattern");
  }
  return patterns;
}

interface ValidatedWorkspacePattern {
  excluded: boolean;
  pattern: string;
}

function validateWorkspacePattern(rawPattern: string): ValidatedWorkspacePattern {
  const excluded = rawPattern.startsWith("!");
  const candidate = excluded ? rawPattern.slice(1) : rawPattern;
  const normalized = candidate.replaceAll("\\", "/");
  const hasTraversal = normalized.split("/").some((segment) => segment.includes(".."));
  const hasWindowsDrive = /^[A-Za-z]:/u.test(normalized);

  if (
    normalized.length === 0 ||
    normalized.includes("\0") ||
    normalized.startsWith("/") ||
    hasWindowsDrive ||
    hasTraversal
  ) {
    throw new Error(`Unsafe workspace pattern: ${rawPattern}`);
  }

  return { excluded, pattern: normalized };
}

function assertWithinWorkspace(root: string, candidate: string, label: string): void {
  const relativePath = relative(root, candidate);
  if (relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error(`${label} resolves outside workspace root`);
  }
}

async function resolveContainedExisting(
  root: string,
  candidate: string,
  label: string
): Promise<string> {
  const lexicalPath = resolve(root, candidate);
  assertWithinWorkspace(root, lexicalPath, label);
  const canonicalPath = await realpath(lexicalPath);
  assertWithinWorkspace(root, canonicalPath, label);
  return canonicalPath;
}

function materializePattern(pattern: string, index: number): string {
  const fixtureName = `unlicensed-${index}`;
  return pattern.replaceAll("**", fixtureName).replaceAll("*", fixtureName).replaceAll("?", "x");
}

async function ensureContainedDirectory(root: string, target: string): Promise<string> {
  assertWithinWorkspace(root, target, "Fixture directory");
  const relativeDirectory = relative(root, target);
  const components = relativeDirectory === "" ? [] : relativeDirectory.split(sep);
  let current = root;

  for (const component of components) {
    const next = resolve(current, component);
    assertWithinWorkspace(root, next, "Fixture directory");

    let metadata;
    try {
      metadata = await lstat(next);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
      await mkdir(next);
      metadata = await lstat(next);
    }

    if (metadata.isSymbolicLink()) {
      throw new Error("Fixture directory symlink could resolve outside workspace root");
    }
    if (!metadata.isDirectory()) {
      throw new Error("Fixture directory component is not a directory");
    }

    current = await realpath(next);
    assertWithinWorkspace(root, current, "Fixture directory");
  }

  return current;
}

async function createUnlicensedFixture(
  root: string,
  pattern: string,
  index: number
): Promise<string> {
  const validated = validateWorkspacePattern(pattern);
  if (validated.excluded) {
    throw new Error(`Unsafe workspace pattern for fixture: ${pattern}`);
  }

  const canonicalRoot = await realpath(root);
  const packageDirectory = materializePattern(validated.pattern, index);
  const lexicalTarget = resolve(canonicalRoot, packageDirectory, "package.json");
  assertWithinWorkspace(canonicalRoot, lexicalTarget, "Fixture manifest");

  const canonicalParent = await ensureContainedDirectory(canonicalRoot, dirname(lexicalTarget));

  let canonicalTarget = resolve(canonicalParent, "package.json");
  assertWithinWorkspace(canonicalRoot, canonicalTarget, "Fixture manifest");

  let targetMetadata;
  try {
    targetMetadata = await lstat(canonicalTarget);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  if (targetMetadata?.isSymbolicLink()) {
    throw new Error("Fixture manifest symlink could resolve outside workspace root");
  }
  if (targetMetadata) {
    canonicalTarget = await realpath(canonicalTarget);
    assertWithinWorkspace(canonicalRoot, canonicalTarget, "Fixture manifest");
  }

  await writeFile(canonicalTarget, JSON.stringify({ name: `unlicensed-${index}` }));
  return relative(canonicalRoot, canonicalTarget);
}

async function findWorkspaceLicenseViolations(root = "."): Promise<string[]> {
  const canonicalRoot = await realpath(root);
  const workspacePath = await resolveContainedExisting(
    canonicalRoot,
    "pnpm-workspace.yaml",
    "Workspace configuration"
  );
  const workspace = await readFile(workspacePath, "utf8");
  const patterns = parseWorkspacePatterns(workspace).map(validateWorkspacePattern);
  const includedPatterns = patterns.filter((entry) => !entry.excluded);
  const excludedPatterns = patterns.filter((entry) => entry.excluded);

  if (includedPatterns.length === 0) {
    throw new Error("pnpm-workspace.yaml must declare an included package pattern");
  }

  async function discover(patternEntries: ValidatedWorkspacePattern[]): Promise<Set<string>> {
    const manifests = new Set<string>();
    for (const entry of patternEntries) {
      const manifestPattern = posix.join(entry.pattern, "package.json");
      for await (const manifestPath of glob(manifestPattern, { cwd: canonicalRoot })) {
        manifests.add(
          await resolveContainedExisting(canonicalRoot, manifestPath, "Discovered manifest")
        );
      }
    }
    return manifests;
  }

  const manifests = await discover(includedPatterns);
  const excludedManifests = await discover(excludedPatterns);
  for (const excludedManifest of excludedManifests) {
    manifests.delete(excludedManifest);
  }

  manifests.add(
    await resolveContainedExisting(canonicalRoot, "package.json", "Root package manifest")
  );

  const candidates = [...manifests]
    .map((canonicalPath) => ({
      canonicalPath,
      manifestPath: relative(canonicalRoot, canonicalPath)
    }))
    .sort((left, right) => left.manifestPath.localeCompare(right.manifestPath));

  const violations: string[] = [];
  for (const candidate of candidates) {
    const manifest = await readManifest(candidate.canonicalPath);
    if (manifest.license !== "Apache-2.0") {
      violations.push(candidate.manifestPath);
    }
  }

  return violations;
}

describe("public licensing", () => {
  it("ships the unmodified canonical Apache License 2.0 text", async () => {
    const license = await readFile("LICENSE");
    const digest = createHash("sha256").update(license).digest("hex");

    expect(digest).toBe(APACHE_2_LICENSE_SHA256);
  });

  it("declares Apache-2.0 in the root and every public package manifest", async () => {
    await expect(findWorkspaceLicenseViolations()).resolves.toEqual([]);
  });

  it("rejects an unlicensed manifest under every declared workspace pattern", async () => {
    const workspace = await readFile("pnpm-workspace.yaml", "utf8");
    const patterns = parseWorkspacePatterns(workspace).filter(
      (pattern) => !pattern.startsWith("!")
    );
    const root = await mkdtemp(join(tmpdir(), "super-agent-licensing-"));

    try {
      await writeFile(
        join(root, "package.json"),
        JSON.stringify({ name: "fixture-root", private: true, license: "Apache-2.0" })
      );
      await writeFile(join(root, "pnpm-workspace.yaml"), workspace);

      const expected: string[] = [];
      for (const [index, pattern] of patterns.entries()) {
        expected.push(await createUnlicensedFixture(root, pattern, index));
      }

      await expect(findWorkspaceLicenseViolations(root)).resolves.toEqual(expected.sort());
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("rejects unsafe patterns before any outside manifest is read", async () => {
    const parent = await mkdtemp(join(tmpdir(), "super-agent-pattern-safety-"));
    const root = join(parent, "workspace");
    const outside = join(parent, "outside");
    const sentinelPath = join(outside, "package.json");
    const unsafePatterns = [
      "../outside",
      "nested/../outside",
      "/outside",
      "C:\\outside\\package",
      "\\\\server\\share\\package"
    ];

    try {
      await mkdir(root, { recursive: true });
      await mkdir(outside, { recursive: true });
      await writeFile(
        join(root, "package.json"),
        JSON.stringify({ name: "fixture-root", private: true, license: "Apache-2.0" })
      );
      await writeFile(sentinelPath, "outside-sentinel");

      for (const pattern of unsafePatterns) {
        await writeFile(join(root, "pnpm-workspace.yaml"), `packages:\n  - "${pattern}"\n`);
        let rejection: unknown;
        try {
          await findWorkspaceLicenseViolations(root);
        } catch (error) {
          rejection = error;
        }
        expect.soft(String(rejection), pattern).toMatch(/unsafe workspace pattern/iu);
      }

      await expect(readFile(sentinelPath, "utf8")).resolves.toBe("outside-sentinel");
    } finally {
      await rm(parent, { force: true, recursive: true });
    }
  });

  it("refuses fixture patterns that could create an outside manifest", async () => {
    const parent = await mkdtemp(join(tmpdir(), "super-agent-fixture-safety-"));
    const root = join(parent, "workspace");
    const outside = join(parent, "outside");
    const sentinelPath = join(outside, "package.json");

    try {
      await mkdir(root, { recursive: true });
      await mkdir(outside, { recursive: true });
      await writeFile(sentinelPath, "outside-sentinel");

      let rejection: unknown;
      try {
        await createUnlicensedFixture(root, "../outside", 0);
      } catch (error) {
        rejection = error;
      }

      expect.soft(String(rejection)).toMatch(/unsafe workspace pattern/iu);
      await expect(readFile(sentinelPath, "utf8")).resolves.toBe("outside-sentinel");
    } finally {
      await rm(parent, { force: true, recursive: true });
    }
  });

  it("refuses a discovered manifest reached through a directory symlink", async () => {
    const parent = await mkdtemp(join(tmpdir(), "super-agent-discovery-symlink-"));
    const root = join(parent, "workspace");
    const outside = join(parent, "outside");

    try {
      await mkdir(join(root, "packages"), { recursive: true });
      await mkdir(outside, { recursive: true });
      await writeFile(
        join(root, "package.json"),
        JSON.stringify({ name: "fixture-root", private: true, license: "Apache-2.0" })
      );
      await writeFile(join(root, "pnpm-workspace.yaml"), "packages:\n  - packages/escape\n");
      await writeFile(join(outside, "package.json"), JSON.stringify({ name: "outside" }));
      await symlink(outside, join(root, "packages", "escape"), "dir");

      await expect(findWorkspaceLicenseViolations(root)).rejects.toThrow(
        /outside workspace root/iu
      );
    } finally {
      await rm(parent, { force: true, recursive: true });
    }
  });

  it("refuses to create a fixture through a directory symlink", async () => {
    const parent = await mkdtemp(join(tmpdir(), "super-agent-fixture-symlink-"));
    const root = join(parent, "workspace");
    const outside = join(parent, "outside");
    const sentinelPath = join(outside, "package.json");

    try {
      await mkdir(join(root, "packages"), { recursive: true });
      await mkdir(outside, { recursive: true });
      await writeFile(sentinelPath, "outside-sentinel");
      await symlink(outside, join(root, "packages", "escape"), "dir");

      let rejection: unknown;
      try {
        await createUnlicensedFixture(root, "packages/escape", 0);
      } catch (error) {
        rejection = error;
      }

      expect.soft(String(rejection)).toMatch(/outside workspace root/iu);
      await expect(readFile(sentinelPath, "utf8")).resolves.toBe("outside-sentinel");
    } finally {
      await rm(parent, { force: true, recursive: true });
    }
  });

  it("does not create nested directories through an outside symlink before refusal", async () => {
    const parent = await mkdtemp(join(tmpdir(), "super-agent-nested-symlink-"));
    const root = join(parent, "workspace");
    const outside = join(parent, "outside");

    try {
      await mkdir(join(root, "packages"), { recursive: true });
      await mkdir(outside, { recursive: true });
      await symlink(outside, join(root, "packages", "escape"), "dir");

      await expect(createUnlicensedFixture(root, "packages/escape/nested/*", 0)).rejects.toThrow(
        /outside workspace root/iu
      );
      await expect(realpath(join(outside, "nested"))).rejects.toMatchObject({
        code: "ENOENT"
      });
    } finally {
      await rm(parent, { force: true, recursive: true });
    }
  });

  it("uses Node 22.0-compatible single-pattern glob exclusion", async () => {
    const implementation = findWorkspaceLicenseViolations.toString();
    expect(implementation).not.toContain(["exclude", ":"].join(""));

    const root = await mkdtemp(join(tmpdir(), "super-agent-exclusion-"));
    try {
      await mkdir(join(root, "packages", "included"), { recursive: true });
      await mkdir(join(root, "packages", "excluded"), { recursive: true });
      await writeFile(
        join(root, "package.json"),
        JSON.stringify({ name: "fixture-root", private: true, license: "Apache-2.0" })
      );
      await writeFile(
        join(root, "pnpm-workspace.yaml"),
        "packages:\n  - packages/*\n  - '!packages/excluded'\n"
      );
      await writeFile(
        join(root, "packages", "included", "package.json"),
        JSON.stringify({ name: "included" })
      );
      await writeFile(
        join(root, "packages", "excluded", "package.json"),
        JSON.stringify({ name: "excluded" })
      );

      await expect(findWorkspaceLicenseViolations(root)).resolves.toEqual([
        join("packages", "included", "package.json")
      ]);
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("preserves the project copyright notice", async () => {
    await expect(readFile("NOTICE", "utf8")).resolves.toBe("Copyright 2026 santyr\n");
  });

  it("attributes the planning-template source with its complete MIT notice", async () => {
    const notices = await readFile("THIRD_PARTY_NOTICES.md", "utf8");

    expect(notices).toContain("Superpowers");
    expect(notices).toContain("https://github.com/obra/superpowers");
    expect(notices).toContain(SUPERPOWERS_MIT_NOTICE);
  });
});
