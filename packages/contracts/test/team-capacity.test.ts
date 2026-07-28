import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
import { describe, expect, it } from "vitest";

const testDirectory = dirname(fileURLToPath(import.meta.url));
async function readJson(path: string): Promise<Record<string, unknown> | null> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }
}

const validView = {
  viewId: "team_view_demo",
  supervisorActorId: "agent_supervisor",
  activeActors: [
    {
      actorId: "agent_supervisor",
      actorRole: "supervisor",
      capacitySnapshots: [
        {
          snapshotId: "snapshot_supervisor_shared",
          capacityPoolId: "pool_shared_weekly",
          state: "fresh_unknown"
        }
      ],
      schedulingState: "constrained",
      acknowledgement: { state: "originator", at: "2030-01-02T00:00:01.000Z" },
      consideredSnapshotIds: [
        "snapshot_supervisor_shared",
        "snapshot_python_shared",
        "snapshot_python_context"
      ],
      reasonCodes: ["self_capacity_unknown", "shared_pool_low", "verifier_reserve"],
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
      actorId: "agent_python",
      actorRole: "worker",
      capacitySnapshots: [
        {
          snapshotId: "snapshot_python_shared",
          capacityPoolId: "pool_shared_weekly",
          state: "fresh_known"
        },
        {
          snapshotId: "snapshot_python_context",
          capacityPoolId: "pool_python_context",
          state: "fresh_known"
        }
      ],
      schedulingState: "constrained",
      acknowledgement: { state: "acknowledged", at: "2030-01-02T00:00:02.000Z" },
      consideredSnapshotIds: [
        "snapshot_supervisor_shared",
        "snapshot_python_shared",
        "snapshot_python_context"
      ],
      reasonCodes: ["coworker_capacity_unknown", "shared_pool_low", "verifier_reserve"],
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
      capacityPoolId: "pool_shared_weekly",
      snapshotIds: ["snapshot_supervisor_shared", "snapshot_python_shared"],
      actorIds: ["agent_supervisor", "agent_python"],
      state: "constrained",
      reservePolicy: "verifier_and_recovery_protected"
    },
    {
      capacityPoolId: "pool_python_context",
      snapshotIds: ["snapshot_python_context"],
      actorIds: ["agent_python"],
      state: "constrained",
      reservePolicy: "verifier_and_recovery_protected"
    }
  ],
  durability: { exactUsage: "ephemeral_only", decisionRecords: "snapshot_pointers_and_reasons" },
  builtAt: "2030-01-02T00:00:01.000Z",
  expiresAt: "2030-01-02T00:05:01.000Z"
} as const;

describe("team capacity schema", () => {
  it("rejects the observed supervisor-omission and unacknowledged-worker failure", async () => {
    const schema = await readJson(join(testDirectory, "../schema/team-capacity.schema.json"));
    expect(schema).not.toBeNull();
    if (!schema) return;
    const omitted = await readJson(
      join(testDirectory, "fixtures/invalid-supervisor-omitted-team-capacity-view.json")
    );
    const validate = ajvWithSantyrVocabulary().compile(schema);
    expect(validate(validView), JSON.stringify(validate.errors)).toBe(true);
    expect(validate(omitted)).toBe(false);
  });

  it("binds every actor decision to self and coworker snapshots", () => {
    const allSnapshots = validView.activeActors.flatMap((actor) =>
      actor.capacitySnapshots.map((snapshot) => ({ actorId: actor.actorId, ...snapshot }))
    );
    const snapshotIds = allSnapshots.map(({ snapshotId }) => snapshotId).sort();
    expect(
      validView.activeActors.some(
        ({ actorId, actorRole }) =>
          actorId === validView.supervisorActorId && actorRole === "supervisor"
      )
    ).toBe(true);
    expect(
      validView.activeActors
        .filter(({ actorRole }) => actorRole === "worker")
        .every(({ acknowledgement }) => acknowledgement.state === "acknowledged")
    ).toBe(true);
    for (const actor of validView.activeActors) {
      expect([...actor.consideredSnapshotIds].sort()).toEqual(snapshotIds);
    }
    for (const pool of validView.capacityPools) {
      const bindings = allSnapshots.filter(
        ({ capacityPoolId }) => capacityPoolId === pool.capacityPoolId
      );
      expect([...pool.snapshotIds].sort()).toEqual(
        bindings.map(({ snapshotId }) => snapshotId).sort()
      );
      expect([...pool.actorIds].sort()).toEqual(
        [...new Set(bindings.map(({ actorId }) => actorId))].sort()
      );
    }
  });

  it("fails closed when any actor snapshot is unknown or stale", async () => {
    const schema = await readJson(join(testDirectory, "../schema/team-capacity.schema.json"));
    expect(schema).not.toBeNull();
    if (!schema) return;
    const validate = ajvWithSantyrVocabulary().compile(schema);
    expect(
      validate({
        ...validView,
        activeActors: validView.activeActors.map((actor, i) =>
          i === 0 ? { ...actor, schedulingState: "available" } : actor
        )
      })
    ).toBe(false);
    expect(
      validate({
        ...validView,
        activeActors: validView.activeActors.map((actor, i) =>
          i === 1
            ? {
                ...actor,
                schedulingState: "available",
                capacitySnapshots: actor.capacitySnapshots.map((snapshot, j) =>
                  j === 0 ? { ...snapshot, state: "stale_known" } : snapshot
                )
              }
            : actor
        )
      })
    ).toBe(false);
    expect(
      validate({
        ...validView,
        activeActors: validView.activeActors.map((actor) => ({
          ...actor,
          schedulingState: "available"
        })),
        capacityPools: validView.capacityPools.map((pool, i) =>
          i === 0 ? { ...pool, state: "unknown" } : pool
        )
      })
    ).toBe(false);
  });
});
