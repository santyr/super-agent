import { Ajv2020 } from "ajv/dist/2020.js";
import santyrMeta from "../schema/santyr-meta.schema.json" with { type: "json" };
import taskSchema from "../schema/task-contract.schema.json" with { type: "json" };
import validTier1 from "./fixtures/valid-tier1-task.json" with { type: "json" };
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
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
const unsupportedVocabularySchemas: Array<{ keyword: string; schema: object }> = [
  {
    keyword: "distinctProperties",
    schema: {
      $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
      type: "object",
      distinctProperties: ["ownerId", "verifierId"]
    }
  },
  {
    keyword: "orderedProperties",
    schema: {
      $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
      type: "object",
      orderedProperties: [
        {
          lowerProperty: "createdAt",
          upperProperty: "updatedAt",
          comparator: "timestamp",
          allowEqual: true
        }
      ]
    }
  },
  {
    keyword: "uniqueItemProperties",
    schema: {
      $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
      type: "array",
      uniqueItemProperties: [["resourceId"]]
    }
  },
  {
    keyword: "validTimestamp",
    schema: {
      $schema: "https://schemas.santyr.dev/super-agent/meta/2020-12",
      type: "string",
      validTimestamp: true
    }
  }
];

describe("task contract schema", () => {
  it("requires a distinct verifier for tier 1", () => {
    const validate = ajvWithSantyrVocabulary().compile(taskSchema);

    expect(validate(validTier1)).toBe(true);
    expect(validate({ ...validTier1, verifierId: validTier1.ownerId })).toBe(false);
  });
  it("orders task lifecycle timestamps", () => {
    const validate = ajvWithSantyrVocabulary().compile(taskSchema);
    expect(validate({ ...validTier1, createdAt: "2030-01-02T00:00:00.000Z" })).toBe(false);
  });
  for (const strict of [true, false]) {
    for (const { keyword, schema } of unsupportedVocabularySchemas) {
      it(`fails closed without the required vocabulary for ${keyword} when strict=${strict}`, () => {
        expect(() => {
          const unsupported = new Ajv2020({ allErrors: true, strict });
          unsupported.addMetaSchema(santyrMeta);
          unsupported.compile(schema);
        }).toThrow(/can't resolve reference.*cross-field\/v1\/required|unknown keyword/i);
      });
    }
  }

  it("publishes a strictly typed Santyr meta-schema", () => {
    expect((santyrMeta as { type?: unknown }).type).toBe("object");
    expect(() => ajvWithSantyrVocabulary()).not.toThrow();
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
