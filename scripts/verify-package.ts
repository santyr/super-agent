import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const defaultPackageDirectory = join(root, "packages/contracts");
const expectedGeneratedFiles = [
  "schema-digests.json",
  "types.ts",
  "validators.d.ts",
  "validators.mjs"
];

interface Arguments {
  json: boolean;
  packageDirectory: string;
  packDestination?: string;
}

function argumentsFrom(argv: string[]): Arguments {
  let json = false;
  let packageDirectory = defaultPackageDirectory;
  let packDestination: string | undefined;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--json") {
      json = true;
      continue;
    }
    if (argument === "--package-directory" || argument === "--pack-destination") {
      const value = argv[index + 1];
      if (!value) throw new Error(argument + " requires a path");
      if (argument === "--package-directory") packageDirectory = resolve(value);
      else packDestination = resolve(value);
      index += 1;
      continue;
    }
    throw new Error("unknown argument: " + argument);
  }
  return { json, packageDirectory, ...(packDestination ? { packDestination } : {}) };
}

function command(name: string, arguments_: string[], cwd: string): string {
  const result = spawnSync(name, arguments_, { cwd, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(
      (name + " " + arguments_.join(" ") + " failed\n" + result.stdout + result.stderr).trim()
    );
  }
  return result.stdout;
}

function commandBuffer(name: string, arguments_: string[], cwd: string): Buffer {
  const result = spawnSync(name, arguments_, { cwd });
  if (result.status !== 0) {
    throw new Error(
      (
        name +
        " " +
        arguments_.join(" ") +
        " failed\n" +
        result.stdout.toString() +
        result.stderr.toString()
      ).trim()
    );
  }
  return result.stdout;
}

function sorted(values: string[]): string[] {
  return values.sort((left, right) => left.localeCompare(right, "en"));
}

function targets(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value !== null && typeof value === "object") return Object.values(value).flatMap(targets);
  return [];
}

function sameList(actual: string[], expected: string[], label: string): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      label + " mismatch: expected [" + expected.join(", ") + "], got [" + actual.join(", ") + "]"
    );
  }
}

async function run(): Promise<void> {
  const arguments_ = argumentsFrom(process.argv.slice(2));
  const temporary = arguments_.packDestination === undefined;
  const destination =
    arguments_.packDestination ?? (await mkdtemp(join(tmpdir(), "super-agent-contracts-pack-")));
  await mkdir(destination, { recursive: true });
  try {
    command(
      process.execPath,
      [
        "--experimental-strip-types",
        "scripts/generate-contracts.ts",
        "--output",
        join(arguments_.packageDirectory, "src/generated"),
        "--check"
      ],
      root
    );
    command(
      "corepack",
      ["pnpm", "pack", "--pack-destination", destination],
      arguments_.packageDirectory
    );
    const tarballName = sorted(
      (await readdir(destination)).filter((name) => name.endsWith(".tgz"))
    ).at(-1);
    if (!tarballName) throw new Error("pnpm pack did not produce a tarball");
    const tarball = join(destination, tarballName);
    const files = sorted(command("tar", ["-tzf", tarball], root).split(/\r?\n/).filter(Boolean));
    if (files.some((filename) => filename.includes("/node_modules/"))) {
      throw new Error("contracts package must not contain node_modules");
    }
    const packageJson = JSON.parse(
      commandBuffer("tar", ["-xOf", tarball, "package/package.json"], root).toString("utf8")
    ) as { dependencies?: Record<string, string>; exports?: Record<string, unknown> };
    if (packageJson.dependencies !== undefined) {
      throw new Error("contracts package must not declare runtime dependencies");
    }
    if (!packageJson.exports) throw new Error("contracts package exports are missing");

    for (const [exportName, value] of Object.entries(packageJson.exports)) {
      const exportTargets = targets(value);
      if (exportTargets.length === 0)
        throw new Error("package export has no target: " + exportName);
      for (const target of exportTargets) {
        if (!target.startsWith("./"))
          throw new Error("package export target is not relative: " + target);
        const packedTarget = "package/" + target.slice(2);
        if (!files.includes(packedTarget)) {
          throw new Error("package export target is missing: " + exportName + " -> " + target);
        }
      }
    }

    const generatedFiles = sorted(
      files
        .filter((filename) => /^package\/src\/generated\/[^/]+$/.test(filename))
        .map((filename) => filename.slice("package/src/generated/".length))
    );
    sameList(generatedFiles, [...expectedGeneratedFiles], "generated package files");

    const digestBytes = commandBuffer(
      "tar",
      ["-xOf", tarball, "package/src/generated/schema-digests.json"],
      root
    );
    const digests = JSON.parse(digestBytes.toString("utf8")) as Record<string, string>;
    const intendedSchemas = sorted(Object.keys(digests));
    const exportedSchemas = sorted(
      Object.keys(packageJson.exports)
        .filter((name) => name.startsWith("./schemas/"))
        .map((name) => name.slice("./schemas/".length))
    );
    const packedSchemas = sorted(
      files
        .filter((filename) => /^package\/schema\/[^/]+\.schema\.json$/.test(filename))
        .map((filename) => filename.slice("package/schema/".length, -".schema.json".length))
    );
    sameList(exportedSchemas, intendedSchemas, "schema exports");
    sameList(packedSchemas, intendedSchemas, "packed schemas");
    for (const name of intendedSchemas) {
      const expectedTarget = "./schema/" + name + ".schema.json";
      if (packageJson.exports["./schemas/" + name] !== expectedTarget) {
        throw new Error("schema export target mismatch: " + name);
      }
      const bytes = commandBuffer(
        "tar",
        ["-xOf", tarball, "package/schema/" + name + ".schema.json"],
        root
      );
      const actualDigest = "sha256:" + createHash("sha256").update(bytes).digest("hex");
      if (digests[name] !== actualDigest) throw new Error("schema digest mismatch: " + name);
    }

    const report = { files, packageJson, tarball };
    process.stdout.write(
      arguments_.json
        ? JSON.stringify(report) + "\n"
        : "verified " +
            tarballName +
            ": " +
            files.length +
            " files, " +
            intendedSchemas.length +
            " schemas, zero runtime dependencies\n"
    );
  } finally {
    if (temporary) await rm(destination, { recursive: true });
  }
}

await run();
