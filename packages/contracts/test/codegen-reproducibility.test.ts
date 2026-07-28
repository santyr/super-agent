import { createHash } from "node:crypto";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const generatedFiles = [
  "schema-digests.json",
  "types.ts",
  "validators.d.ts",
  "validators.mjs"
] as const;
const temporaryDirectories: string[] = [];

async function temporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "super-agent-contracts-"));
  temporaryDirectories.push(directory);
  return directory;
}

function runGenerator(output: string, check = false) {
  return spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "scripts/generate-contracts.ts",
      "--output",
      output,
      ...(check ? ["--check"] : [])
    ],
    { cwd: repositoryRoot, encoding: "utf8" }
  );
}

async function digestTree(directory: string): Promise<Record<string, string>> {
  const entries = await Promise.all(
    generatedFiles.map(async (filename) => {
      const bytes = await readFile(join(directory, filename));
      return [filename, createHash("sha256").update(bytes).digest("hex")] as const;
    })
  );
  return Object.fromEntries(entries);
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true }))
  );
});

describe("contract generation", () => {
  it("generates byte-identical LF UTF-8 outputs twice", async () => {
    const first = await temporaryDirectory();
    const second = await temporaryDirectory();

    expect(runGenerator(first).status).toBe(0);
    expect(runGenerator(second).status).toBe(0);
    expect(await digestTree(first)).toEqual(await digestTree(second));

    for (const filename of generatedFiles) {
      const bytes = await readFile(join(first, filename));
      expect(bytes.at(-1)).toBe(0x0a);
      expect(bytes.includes(Buffer.from("\r\n"))).toBe(false);
    }
  });

  it("fails generated-output verification when one byte is dirty", async () => {
    const output = await temporaryDirectory();
    expect(runGenerator(output).status).toBe(0);
    expect(runGenerator(output, true).status).toBe(0);

    await writeFile(join(output, "types.ts"), "// dirty\n", "utf8");
    const dirty = runGenerator(output, true);

    expect(dirty.status).not.toBe(0);
    expect(dirty.stderr).toContain("types.ts");
  });

  it("rejects unexpected stale files in the generated directory", async () => {
    const output = await temporaryDirectory();
    expect(runGenerator(output).status).toBe(0);
    await writeFile(join(output, "obsolete-validator.mjs"), "export default true;\n", "utf8");

    const dirty = runGenerator(output, true);

    expect(dirty.status).not.toBe(0);
    expect(dirty.stderr).toContain("obsolete-validator.mjs");
  });

  it("hashes the exact source bytes that are published, including line endings", async () => {
    const output = await temporaryDirectory();
    expect(runGenerator(output).status).toBe(0);
    const recorded = JSON.parse(
      await readFile(join(output, "schema-digests.json"), "utf8")
    ) as Record<string, string>;
    const schemaDirectory = join(repositoryRoot, "packages/contracts/schema");
    const filenames = (await readdir(schemaDirectory))
      .filter((filename) => filename.endsWith(".schema.json"))
      .sort((left, right) => left.localeCompare(right, "en"));

    expect(Object.keys(recorded)).toEqual(
      filenames.map((filename) => filename.replace(/\.schema\.json$/, ""))
    );
    for (const filename of filenames) {
      const name = filename.replace(/\.schema\.json$/, "");
      const bytes = await readFile(join(schemaDirectory, filename));
      expect(recorded[name]).toBe(`sha256:${createHash("sha256").update(bytes).digest("hex")}`);
      const crlf = Buffer.from(bytes.toString("utf8").replace(/\n/g, "\r\n"), "utf8");
      expect(createHash("sha256").update(crlf).digest("hex")).not.toBe(
        createHash("sha256").update(bytes).digest("hex")
      );
    }
  });

  it("generates TypeScript assignable from schema-valid maps and intersections", async () => {
    const output = await temporaryDirectory();
    expect(runGenerator(output).status).toBe(0);
    const fixture = join(output, "schema-valid-fixture.ts");
    await writeFile(
      fixture,
      `import type { CapacitySnapshot, RoleContract } from "./types.js";\n\nconst role: RoleContract = {\n  kind: "role_definition",\n  roleId: "reviewer",\n  version: 1,\n  description: "Independent reviewer",\n  requiredCapabilities: ["coordination.review.v1"],\n  actions: { "repository:read": "allow" },\n  evidenceDuties: ["review"],\n  completionConditions: ["Review delivered"]\n};\n\nconst capacity: CapacitySnapshot = {\n  snapshotId: "snapshot_demo",\n  actorId: "agent_demo",\n  adapterId: "adapter_demo",\n  capabilityVersion: "capacity.v1",\n  state: "known",\n  capacityPoolId: "pool_demo",\n  measurementSource: "runtime_observed",\n  confidence: 1,\n  operationalSignals: [],\n  dimensions: [{ resourceId: "tokens_demo", state: "known", unit: "tokens", limitKind: "hard", remaining: 1, windowStartedAt: "2030-01-01T00:00:00.000Z", resetsAt: "2030-01-08T00:00:00.000Z" }],\n  observedAt: "2030-01-01T00:00:00.000Z",\n  sourceTimestamp: "2030-01-01T00:00:00.000Z",\n  expiresAt: "2030-01-01T00:01:00.000Z",\n  queryTimeoutMilliseconds: 1000,\n  parserVersion: "parser.v1",\n  warningCodes: []\n};\n\n// @ts-expect-error known dimensions require identity, unit, limit kind, and a metric\nconst incomplete: CapacitySnapshot["dimensions"][number] = { remaining: 1 };\nvoid role;\nvoid capacity;\nvoid incomplete;\n`,
      "utf8"
    );
    const compiled = spawnSync(
      "corepack",
      [
        "pnpm",
        "exec",
        "tsc",
        "--noEmit",
        "--strict",
        "--skipLibCheck",
        "--target",
        "ES2022",
        "--module",
        "NodeNext",
        "--moduleResolution",
        "NodeNext",
        fixture
      ],
      { cwd: repositoryRoot, encoding: "utf8" }
    );

    expect(compiled.status, compiled.stdout + compiled.stderr).toBe(0);
  });

  it("emits standalone validators that preserve required Santyr vocabulary semantics", async () => {
    const output = await temporaryDirectory();
    expect(runGenerator(output).status).toBe(0);

    const validators = (await import(pathToFileURL(join(output, "validators.mjs")).href)) as {
      validateCapacity(value: unknown): boolean;
      validateTaskContract(value: unknown): boolean;
      validateTeamCapacity(value: unknown): boolean;
      validateEvidence(value: unknown): boolean;
      validateManifest(value: unknown): boolean;
      schemaDigest(name: string): string;
    };
    const task = JSON.parse(
      await readFile(
        join(repositoryRoot, "packages/contracts/test/fixtures/valid-tier1-task.json"),
        "utf8"
      )
    ) as Record<string, unknown>;
    const digest = `sha256:${"0".repeat(64)}`;

    const capacity = {
      snapshotId: "snapshot_demo",
      actorId: "agent_supervisor",
      adapterId: "adapter_demo",
      capabilityVersion: "capacity.v1",
      state: "known",
      capacityPoolId: "pool_shared",
      measurementSource: "runtime_observed",
      confidence: 1,
      operationalSignals: [],
      dimensions: [
        {
          resourceId: "weekly_usage",
          state: "known",
          unit: "basis_points",
          limitKind: "hard",
          consumed: 7900,
          remaining: 2100,
          limit: 10000,
          windowStartedAt: "2030-01-01T00:00:00.000Z",
          resetsAt: "2030-01-08T00:00:00.000Z"
        }
      ],
      observedAt: "2030-01-02T00:00:00.000Z",
      sourceTimestamp: "2030-01-02T00:00:00.000Z",
      expiresAt: "2030-01-02T00:05:00.000Z",
      queryTimeoutMilliseconds: 1000,
      parserVersion: "parser.v1",
      warningCodes: []
    };
    const teamCapacity = {
      viewId: "team_view_demo",
      supervisorActorId: "agent_supervisor",
      activeActors: [
        {
          actorId: "agent_supervisor",
          actorRole: "supervisor",
          capacitySnapshots: [
            {
              snapshotId: "snapshot_supervisor",
              capacityPoolId: "pool_shared",
              state: "fresh_unknown"
            }
          ],
          schedulingState: "constrained",
          acknowledgement: { state: "originator", at: "2030-01-02T00:00:01.000Z" },
          consideredSnapshotIds: ["snapshot_supervisor", "snapshot_worker"],
          reasonCodes: ["self_capacity_unknown", "shared_pool_low"],
          adjustment: {
            taskRequests: "reduce",
            crossWorkerRequests: "coalesce",
            concurrencyLimit: 1,
            checkpointHandoff: "checkpoint_soon",
            verifierRecoveryReserve: "preserve",
            supervisorRequest: "none",
            authorityExpansion: false
          }
        },
        {
          actorId: "agent_worker",
          actorRole: "worker",
          capacitySnapshots: [
            {
              snapshotId: "snapshot_worker",
              capacityPoolId: "pool_shared",
              state: "fresh_known"
            }
          ],
          schedulingState: "constrained",
          acknowledgement: { state: "acknowledged", at: "2030-01-02T00:00:02.000Z" },
          consideredSnapshotIds: ["snapshot_supervisor", "snapshot_worker"],
          reasonCodes: ["coworker_capacity_unknown", "shared_pool_low"],
          adjustment: {
            taskRequests: "reduce",
            crossWorkerRequests: "coalesce",
            concurrencyLimit: 1,
            checkpointHandoff: "checkpoint_soon",
            verifierRecoveryReserve: "preserve",
            supervisorRequest: "reassign",
            authorityExpansion: false
          }
        }
      ],
      capacityPools: [
        {
          capacityPoolId: "pool_shared",
          snapshotIds: ["snapshot_supervisor", "snapshot_worker"],
          actorIds: ["agent_supervisor", "agent_worker"],
          state: "constrained",
          reservePolicy: "verifier_and_recovery_protected"
        }
      ],
      durability: {
        exactUsage: "ephemeral_only",
        decisionRecords: "snapshot_pointers_and_reasons"
      },
      builtAt: "2030-01-02T00:00:01.000Z",
      expiresAt: "2030-01-02T00:05:01.000Z"
    };

    expect(validators.validateCapacity(capacity)).toBe(true);
    expect(
      validators.validateCapacity({
        ...capacity,
        dimensions: [
          {
            resourceId: "weekly_usage",
            state: "known",
            unit: "basis_points",
            limitKind: "hard",
            value: 1700,
            windowStartedAt: "2030-01-01T00:00:00.000Z",
            resetsAt: "2030-01-08T00:00:00.000Z"
          }
        ]
      })
    ).toBe(false);
    expect(
      validators.validateCapacity({
        ...capacity,
        dimensions: [
          {
            resourceId: "weekly_usage",
            state: "known",
            unit: "basis_points",
            limitKind: "hard",
            reserved: 1000,
            limit: 10000,
            windowStartedAt: "2030-01-01T00:00:00.000Z",
            resetsAt: "2030-01-08T00:00:00.000Z"
          }
        ]
      })
    ).toBe(false);
    expect(
      validators.validateCapacity({
        ...capacity,
        dimensions: [
          {
            ...capacity.dimensions[0],
            consumed: 10001
          }
        ]
      })
    ).toBe(false);
    expect(validators.validateTeamCapacity(teamCapacity)).toBe(true);
    expect(
      validators.validateTeamCapacity({
        ...teamCapacity,
        activeActors: teamCapacity.activeActors.slice(1)
      })
    ).toBe(false);
    expect(
      validators.validateTeamCapacity({
        ...teamCapacity,
        activeActors: teamCapacity.activeActors.map((actor) => ({
          ...actor,
          schedulingState: "available"
        })),
        capacityPools: teamCapacity.capacityPools.map((pool) => ({
          ...pool,
          state: "unknown"
        }))
      })
    ).toBe(false);
    expect(validators.validateTaskContract(task)).toBe(true);
    expect(validators.validateTaskContract({ ...task, verifierId: task.ownerId })).toBe(false);
    expect(
      validators.validateEvidence({
        taskId: "task_demo",
        criterionId: "review",
        actorId: "agent_verifier",
        contractVersion: 2,
        attemptId: "attempt_demo",
        artifactGeneration: 1,
        criterionRevision: 1,
        observedAt: "2030-02-31T00:00:00.000Z",
        result: "pass",
        notes: "Impossible dates remain invalid in standalone output."
      })
    ).toBe(false);
    expect(
      validators.validateManifest({
        manifestVersion: 1,
        protocolVersion: "1.0.0",
        protocolDigest: digest,
        taskSchemaVersion: "1.0.0",
        taskSchemaDigest: digest,
        adapterApiVersion: "1.0.0",
        hexmemApiRange: { min: "2.0.0", maxExclusive: "1.0.0" },
        capabilities: ["coordination.tasks.v1"],
        generatedPointersDigest: digest
      })
    ).toBe(false);
    expect(validators.schemaDigest("task-contract")).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(() => validators.schemaDigest("unknown")).toThrow(/unknown schema/i);
  });
});
