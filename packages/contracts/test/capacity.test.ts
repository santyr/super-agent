import capacitySchema from "../schema/capacity.schema.json" with { type: "json" };
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
import { describe, expect, it } from "vitest";

const knownCapacity = {
  snapshotId: "snapshot_demo",
  actorId: "agent_demo",
  adapterId: "adapter_demo",
  capabilityVersion: "usage.telemetry.v1",
  state: "known",
  capacityPoolId: "pool_opaque_demo",
  measurementSource: "provider_observed",
  confidence: 0.95,
  operationalSignals: [
    {
      code: "context_pressure",
      state: "active",
      severity: "high",
      observedAt: "2030-01-02T00:00:00.000Z"
    }
  ],
  dimensions: [
    {
      resourceId: "weekly_tokens",
      state: "known",
      unit: "tokens",
      limitKind: "hard",
      consumed: 100,
      remaining: 900,
      reserved: 100,
      limit: 1100,
      windowStartedAt: "2030-01-01T00:00:00.000Z",
      resetsAt: "2030-01-08T00:00:00.000Z"
    }
  ],
  observedAt: "2030-01-02T00:00:00.000Z",
  sourceTimestamp: "2030-01-02T00:00:00.000Z",
  expiresAt: "2030-01-02T00:05:00.000Z",
  queryTimeoutMilliseconds: 5000,
  parserVersion: "usage-parser-v1",
  warningCodes: []
} as const;

const unknownCapacity = {
  ...knownCapacity,
  state: "unknown",
  dimensions: [
    { resourceId: "weekly_tokens", state: "unknown", unit: "tokens", warningCode: "unsupported" }
  ],
  warningCodes: ["unsupported"]
} as const;

describe("capacity schema", () => {
  it("normalizes direction and window semantics instead of accepting a bare percentage", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    const normalizedWeeklyCapacity = {
      ...knownCapacity,
      dimensions: [
        {
          ...knownCapacity.dimensions[0],
          unit: "basis_points",
          consumed: 7900,
          remaining: 2100,
          limit: 10000
        }
      ]
    };
    expect(validate(normalizedWeeklyCapacity)).toBe(true);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          {
            resourceId: "python_usage",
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
      validate({
        ...unknownCapacity,
        operationalSignals: [],
        dimensions: [
          {
            resourceId: "python_usage",
            state: "unknown",
            unit: "basis_points",
            warningCode: "ambiguous"
          }
        ],
        warningCodes: ["ambiguous"]
      })
    ).toBe(true);
    expect(
      validate({
        ...knownCapacity,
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
      validate({
        ...knownCapacity,
        dimensions: [
          {
            ...knownCapacity.dimensions[0],
            unit: "basis_points",
            consumed: 10001,
            remaining: 0,
            reserved: 0,
            limit: 10000
          }
        ]
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          {
            ...knownCapacity.dimensions[0],
            unit: "basis_points",
            consumed: 0,
            remaining: 10001,
            reserved: 0,
            limit: 10000
          }
        ]
      })
    ).toBe(false);
  });

  it("accepts only bounded operational signals without prompts or raw billing", () => {
    expect(capacitySchema.required).toContain("operationalSignals");
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(validate(knownCapacity)).toBe(true);
    expect(
      validate({
        ...knownCapacity,
        operationalSignals: [
          {
            code: "rate_limited",
            state: "active",
            severity: "medium",
            observedAt: knownCapacity.observedAt,
            privatePrompt: "do not persist"
          }
        ]
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        operationalSignals: [
          {
            code: "review_backlog",
            state: "active",
            severity: "medium",
            observedAt: knownCapacity.observedAt,
            rawBilling: { amount: 42 }
          }
        ]
      })
    ).toBe(false);
  });

  it("requires explicit consumed or remaining direction for known quota dimensions", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          {
            ...knownCapacity.dimensions[0],
            unit: "basis_points",
            consumed: undefined,
            remaining: undefined,
            reserved: 1000,
            limit: 10000
          }
        ]
      })
    ).toBe(false);
  });

  it("bounds normalized percentage-like values at 10000 basis points", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          {
            ...knownCapacity.dimensions[0],
            unit: "basis_points",
            consumed: 17000,
            remaining: 0,
            limit: 10000
          }
        ]
      })
    ).toBe(false);
  });

  it("enforces exact units, non-negative capacity, and fail-closed unknown values", () => {
    expect(capacitySchema.title).toBe("CapacitySnapshot");
    expect(capacitySchema.$defs.resourceDimension.title).toBe("ResourceDimension");

    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);

    expect(validate(knownCapacity)).toBe(true);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [{ ...knownCapacity.dimensions[0], remaining: -1 }]
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [{ ...knownCapacity.dimensions[0], unit: "percent" }]
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        state: "unknown",
        dimensions: [{ ...knownCapacity.dimensions[0], state: "unknown" }]
      })
    ).toBe(false);
    expect(validate({ ...knownCapacity, warningCodes: ["stale_source"] })).toBe(false);
    expect(validate(unknownCapacity)).toBe(true);
    expect(validate({ ...unknownCapacity, warningCodes: [] })).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          knownCapacity.dimensions[0],
          { ...knownCapacity.dimensions[0], remaining: 800 }
        ]
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        sourceTimestamp: "2030-01-02T00:00:01.000Z"
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        expiresAt: knownCapacity.observedAt
      })
    ).toBe(false);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          {
            ...knownCapacity.dimensions[0],
            resetsAt: knownCapacity.dimensions[0].windowStartedAt
          }
        ]
      })
    ).toBe(false);
  });
  it("rejects warnings on known snapshots", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(validate({ ...knownCapacity, warningCodes: ["stale_source"] })).toBe(false);
  });

  it("requires warning evidence on unknown snapshots", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(validate(unknownCapacity)).toBe(true);
    expect(validate({ ...unknownCapacity, warningCodes: [] })).toBe(false);
  });

  it("rejects repeated resource identifiers across distinct dimensions", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          knownCapacity.dimensions[0],
          { ...knownCapacity.dimensions[0], remaining: 800 }
        ]
      })
    ).toBe(false);
  });

  it("orders source timestamps at or before observation", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(validate(knownCapacity)).toBe(true);
    expect(validate({ ...knownCapacity, sourceTimestamp: "2030-01-02T00:00:01.000Z" })).toBe(false);
  });

  it("orders observation strictly before expiry", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(validate({ ...knownCapacity, expiresAt: knownCapacity.observedAt })).toBe(false);
  });

  it("orders resource windows strictly before reset", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(
      validate({
        ...knownCapacity,
        dimensions: [
          {
            ...knownCapacity.dimensions[0],
            resetsAt: knownCapacity.dimensions[0].windowStartedAt
          }
        ]
      })
    ).toBe(false);
  });
  it("rejects impossible calendar timestamps", () => {
    const validate = ajvWithSantyrVocabulary().compile(capacitySchema);
    expect(
      validate({
        ...knownCapacity,
        sourceTimestamp: "2030-02-31T00:00:00.000Z",
        observedAt: "2030-03-03T00:00:00.000Z",
        expiresAt: "2030-03-03T00:05:00.000Z"
      })
    ).toBe(false);
  });
});
