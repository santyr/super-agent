import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const contractsDirectory = join(repositoryRoot, "packages/contracts");
const temporaryDirectories: string[] = [];

interface PackageReport {
  files: string[];
  packageJson: {
    dependencies?: Record<string, string>;
    exports?: Record<string, unknown>;
    name?: string;
    private?: boolean;
    publishConfig?: {
      access?: string;
      provenance?: boolean;
    };
    version?: string;
  };
  tarball: string;
}

async function temporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "super-agent-pack-"));
  temporaryDirectories.push(directory);
  return directory;
}

function runVerifier(destination: string, packageDirectory = contractsDirectory) {
  return spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "scripts/verify-package.ts",
      "--pack-destination",
      destination,
      "--package-directory",
      packageDirectory,
      "--json"
    ],
    { cwd: repositoryRoot, encoding: "utf8" }
  );
}

function tarBytes(tarball: string, filename: string): Buffer {
  const result = spawnSync("tar", ["-xOf", tarball, filename]);
  expect(result.status, result.stderr.toString()).toBe(0);
  return result.stdout;
}

function exportTargets(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value !== null && typeof value === "object") {
    return Object.values(value).flatMap(exportTargets);
  }
  return [];
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true }))
  );
});

describe("published contracts package", () => {
  it("exports every intended schema and authenticates each exact tar byte", async () => {
    const destination = await temporaryDirectory();
    const result = runVerifier(destination);
    expect(result.status, result.stderr).toBe(0);
    const report = JSON.parse(result.stdout) as PackageReport;
    const exports = report.packageJson.exports;
    expect(exports).toBeDefined();
    if (!exports) throw new Error("package exports missing");

    expect(report.packageJson.name).toBe("@santyr/super-agent-contracts");
    expect(report.packageJson.version).toBe("0.1.0-rc.1");
    expect(report.packageJson.private).not.toBe(true);
    expect(report.packageJson.publishConfig).toEqual({ access: "public", provenance: true });
    expect(report.packageJson.dependencies).toBeUndefined();
    const sourceSchemaNames = (await readdir(join(contractsDirectory, "schema")))
      .filter((filename) => filename.endsWith(".schema.json"))
      .map((filename) => filename.replace(/\.schema\.json$/, ""))
      .sort((left, right) => left.localeCompare(right, "en"));
    const packedSchemaNames = report.files
      .filter((filename) => /^package\/schema\/[^/]+\.schema\.json$/.test(filename))
      .map((filename) => filename.replace(/^package\/schema\//, "").replace(/\.schema\.json$/, ""))
      .sort((left, right) => left.localeCompare(right, "en"));
    const schemaExportNames = Object.keys(exports)
      .filter((name) => name.startsWith("./schemas/"))
      .map((name) => name.slice("./schemas/".length))
      .sort((left, right) => left.localeCompare(right, "en"));

    expect(packedSchemaNames).toEqual(sourceSchemaNames);
    expect(schemaExportNames).toEqual(sourceSchemaNames);
    for (const [exportName, target] of Object.entries(exports)) {
      for (const filename of exportTargets(target)) {
        expect(report.files, exportName + " -> " + filename).toContain(
          "package/" + filename.replace(/^\.\//, "")
        );
      }
    }

    const recorded = JSON.parse(
      tarBytes(report.tarball, "package/src/generated/schema-digests.json").toString("utf8")
    ) as Record<string, string>;
    expect(Object.keys(recorded)).toEqual(sourceSchemaNames);
    for (const name of sourceSchemaNames) {
      const bytes = tarBytes(report.tarball, "package/schema/" + name + ".schema.json");
      expect(recorded[name]).toBe("sha256:" + createHash("sha256").update(bytes).digest("hex"));
      const crlf = Buffer.from(bytes.toString("utf8").replace(/\n/g, "\r\n"), "utf8");
      expect(createHash("sha256").update(crlf).digest("hex")).not.toBe(
        createHash("sha256").update(bytes).digest("hex")
      );
    }
  });

  it("rejects a package whose actor schema export points to an excluded file", async () => {
    const root = await temporaryDirectory();
    const copyDirectory = join(root, "contracts-copy");
    const destination = join(root, "pack");
    await cp(contractsDirectory, copyDirectory, { recursive: true });
    await rm(join(copyDirectory, "schema/actor.schema.json"));

    const result = runVerifier(destination, copyDirectory);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("actor");
  });

  it("rejects unexpected generated files instead of packing stale artifacts", async () => {
    const root = await temporaryDirectory();
    const copyDirectory = join(root, "contracts-copy");
    const destination = join(root, "pack");
    await cp(contractsDirectory, copyDirectory, { recursive: true });
    await writeFile(
      join(copyDirectory, "src/generated/obsolete-validator.mjs"),
      "export default true;\n",
      "utf8"
    );

    const result = runVerifier(destination, copyDirectory);

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("obsolete-validator.mjs");
  });
});
