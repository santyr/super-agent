import Ajv2020 from "ajv/dist/2020.js";
import evidenceSchema from "../schema/evidence.schema.json" with { type: "json" };
import { describe, expect, it } from "vitest";

const evidence = {
  taskId: "task_demo",
  criterionId: "review",
  actorId: "agent_verifier",
  contractVersion: 2,
  attemptId: "attempt_demo",
  artifactGeneration: 1,
  criterionRevision: 1,
  observedAt: "2030-01-01T00:00:00.000Z",
  result: "pass",
  notes: "Re-derived the acceptance criterion from the artifact."
} as const;

describe("evidence schema", () => {
  it("binds evidence to one contract, attempt, artifact generation, and criterion revision", () => {
    const validate = new Ajv2020({ allErrors: true, strict: true }).compile(evidenceSchema);

    expect(validate(evidence)).toBe(true);
    expect(validate({ ...evidence, attemptId: undefined })).toBe(false);
    expect(validate({ ...evidence, artifactGeneration: 0 })).toBe(false);
    expect(validate({ ...evidence, criterionRevision: 0 })).toBe(false);
  });

  it("rejects undeclared evidence fields", () => {
    const validate = new Ajv2020({ allErrors: true, strict: true }).compile(evidenceSchema);

    expect(validate({ ...evidence, command: "do not execute this" })).toBe(false);
  });
});
