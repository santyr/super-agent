import coordinationErrorSchema from "../schema/coordination-error.schema.json" with { type: "json" };
import negotiationSchema from "../schema/negotiation.schema.json" with { type: "json" };
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
import { describe, expect, it } from "vitest";

const revisedOffer = {
  kind: "task_offer",
  offerId: "offer_demo_v2",
  taskId: "task_demo",
  contractVersion: 2,
  offerRevision: 2,
  supersedesOfferId: "offer_demo_v1",
  semanticChangeSummary: "Narrowed the action scope to read-only repository inspection.",
  offeredToActorId: "agent_worker",
  offeredByActorId: "agent_supervisor",
  offeredAt: "2030-01-01T00:00:00.000Z",
  expiresAt: "2030-01-01T01:00:00.000Z"
} as const;

describe("negotiation schemas", () => {
  it("requires honest revision summaries and structured terminal refusal errors", () => {
    expect(negotiationSchema.$defs.taskOffer.title).toBe("TaskOffer");
    expect(negotiationSchema.$defs.taskDecline.title).toBe("TaskDecline");
    expect(coordinationErrorSchema.title).toBe("CoordinationError");

    const ajv = ajvWithSantyrVocabulary();
    const validateNegotiation = ajv.compile(negotiationSchema);
    const validateError = ajv.compile(coordinationErrorSchema);

    expect(validateNegotiation(revisedOffer)).toBe(true);
    expect(validateNegotiation({ ...revisedOffer, semanticChangeSummary: undefined })).toBe(false);
    expect(validateNegotiation({ ...revisedOffer, semanticChangeSummary: "   " })).toBe(false);
    expect(validateNegotiation({ ...revisedOffer, expiresAt: revisedOffer.offeredAt })).toBe(false);
    expect(validateNegotiation({ ...revisedOffer, offeredAt: "2030-01-01T02:00:00.000Z" })).toBe(
      false
    );
    expect(
      validateNegotiation({
        kind: "task_decline",
        declineId: "decline_demo",
        offerId: "offer_demo_v2",
        taskId: "task_demo",
        contractVersion: 2,
        actorId: "agent_worker",
        reason: "unsafe_method",
        explanation: "The proposed method exceeds the task action scope.",
        declinedAt: "2030-01-01T00:05:00.000Z"
      })
    ).toBe(true);
    expect(
      validateError({
        code: "protocol_incompatible",
        message: "The worker cannot accept this protocol digest.",
        retryability: "terminal",
        occurredAt: "2030-01-01T00:05:00.000Z"
      })
    ).toBe(true);
  });
  it("rejects whitespace-only semantic change summaries", () => {
    const validate = ajvWithSantyrVocabulary().compile(negotiationSchema);
    expect(validate({ ...revisedOffer, semanticChangeSummary: "   " })).toBe(false);
  });

  it("orders offers strictly before expiry", () => {
    const validate = ajvWithSantyrVocabulary().compile(negotiationSchema);
    expect(validate({ ...revisedOffer, expiresAt: revisedOffer.offeredAt })).toBe(false);
  });

  it("rejects offers created after expiry", () => {
    const validate = ajvWithSantyrVocabulary().compile(negotiationSchema);
    expect(validate({ ...revisedOffer, offeredAt: "2030-01-01T02:00:00.000Z" })).toBe(false);
  });
});
