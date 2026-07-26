import coordinationErrorSchema from "../schema/coordination-error.schema.json" with { type: "json" };
import provisionerSchema from "../schema/provisioner.schema.json" with { type: "json" };
import roleSchema from "../schema/role.schema.json" with { type: "json" };
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
import { describe, expect, it } from "vitest";

const roleAssignment = {
  kind: "role_assignment",
  assignmentId: "assignment_demo",
  taskId: "task_demo",
  phaseId: "phase_review",
  roleId: "auditor",
  roleVersion: 1,
  actorId: "agent_auditor",
  assignedByActorId: "agent_supervisor",
  supervisorFence: 1,
  actionScopes: ["repository:read"],
  assignedAt: "2030-01-01T00:00:00.000Z"
};

describe("semantic timestamp validation", () => {
  it("rejects an impossible RoleAssignment assignedAt when endsAt is omitted", () => {
    const validate = ajvWithSantyrVocabulary().compile(roleSchema);

    expect(validate({ ...roleAssignment, assignedAt: "2030-02-31T00:00:00.000Z" })).toBe(false);
  });

  it("rejects an impossible ApprovedLaunchSpec createdAt", () => {
    const ajv = ajvWithSantyrVocabulary();
    const validateLaunch = ajv.compile(provisionerSchema);

    expect(
      validateLaunch({
        launchId: "launch_demo",
        templateId: "template_demo",
        projectId: "project_demo",
        taskId: "task_demo",
        roleAssignmentId: "assignment_demo",
        requestedByActorId: "agent_supervisor",
        supervisorFence: 1,
        modelPolicyId: "policy_demo",
        createdAt: "2030-02-31T00:00:00.000Z"
      })
    ).toBe(false);
  });

  it("rejects an impossible CoordinationError occurredAt", () => {
    const validateError = ajvWithSantyrVocabulary().compile(coordinationErrorSchema);

    expect(
      validateError({
        code: "offer_expired",
        message: "The offer expired before acceptance.",
        retryability: "terminal",
        occurredAt: "2030-02-31T00:00:00.000Z"
      })
    ).toBe(false);
  });

  it("keeps timestamp validity and paired ordering as independent invariants", () => {
    const validate = ajvWithSantyrVocabulary().compile(roleSchema);

    expect(validate({ ...roleAssignment, endsAt: "2030-01-01T01:00:00.000Z" })).toBe(true);
    expect(validate({ ...roleAssignment, endsAt: roleAssignment.assignedAt })).toBe(false);
    expect(
      validate({
        ...roleAssignment,
        assignedAt: "2030-02-31T00:00:00.000Z",
        endsAt: "2030-03-01T01:00:00.000Z"
      })
    ).toBe(false);
  });
});
