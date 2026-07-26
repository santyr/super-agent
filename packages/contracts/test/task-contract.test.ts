import Ajv2020 from "ajv/dist/2020.js";
import santyrMeta from "../schema/santyr-meta.schema.json" with { type: "json" };
import taskSchema from "../schema/task-contract.schema.json" with { type: "json" };
import validTier1 from "./fixtures/valid-tier1-task.json" with { type: "json" };
import { describe, expect, it } from "vitest";

const taskStatuses = [
  "pending",
  "offered",
  "accepted",
  "claimed",
  "in_progress",
  "ready_for_review",
  "changes_requested",
  "blocked",
  "handoff_pending",
  "approved",
  "completed",
  "failed",
  "cancelled",
  "superseded"
] as const;

function ajvWithSantyrVocabulary(): Ajv2020 {
  const ajv = new Ajv2020({ allErrors: true, strict: true });

  ajv.addKeyword({
    keyword: "distinctProperties",
    type: "object",
    schemaType: "array",
    metaSchema: {
      type: "array",
      items: { type: "string", minLength: 1 },
      minItems: 2,
      uniqueItems: true
    },
    validate(propertyNames: string[], data: Record<string, unknown>) {
      const values = propertyNames.map((propertyName) => data[propertyName]);
      return values.every((value, index) => values.indexOf(value) === index);
    }
  });
  ajv.addMetaSchema(santyrMeta);

  return ajv;
}

describe("task contract schema", () => {
  it("requires a distinct verifier for tier 1", () => {
    const validate = ajvWithSantyrVocabulary().compile(taskSchema);

    expect(validate(validTier1)).toBe(true);
    expect(validate({ ...validTier1, verifierId: validTier1.ownerId })).toBe(false);
  });

  it("requires validators to implement the Santyr cross-field vocabulary", () => {
    const unsupported = new Ajv2020({ allErrors: true, strict: true });
    unsupported.addMetaSchema(santyrMeta);

    expect(() => unsupported.compile(taskSchema)).toThrow(/unknown keyword.*distinctProperties/i);
  });

  it("publishes the exact task status state machine", () => {
    expect(taskSchema.$defs.taskStatus.enum).toEqual(taskStatuses);
  });

  it("rejects undeclared fields and executable-looking action scopes", () => {
    const validate = ajvWithSantyrVocabulary().compile(taskSchema);

    expect(validate({ ...validTier1, injected: true })).toBe(false);
    expect(validate({ ...validTier1, actionScopes: ["shell:run rm"] })).toBe(false);
  });
});
