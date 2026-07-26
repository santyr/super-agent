import capabilitiesSchema from "../schema/capabilities.schema.json" with { type: "json" };
import roleSchema from "../schema/role.schema.json" with { type: "json" };
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
import { describe, expect, it } from "vitest";

describe("role schemas", () => {
  it("publishes scoped capabilities and makes allowed/prohibited action overlap impossible", () => {
    expect(capabilitiesSchema.title).toBe("CapabilityDescriptor");
    expect(roleSchema.$defs.roleDefinition.title).toBe("RoleDefinition");
    expect(roleSchema.$defs.roleAssignment.title).toBe("RoleAssignment");

    const ajv = ajvWithSantyrVocabulary();
    const validateCapability = ajv.compile(capabilitiesSchema);
    const validateRole = ajv.compile(roleSchema);
    const capability = {
      capabilityId: "repository.audit.v1",
      version: "1.0.0",
      description: "Read repository artifacts and report evidence-backed findings.",
      actionScopes: ["repository:read", "evidence:append"]
    };
    const role = {
      kind: "role_definition",
      roleId: "auditor",
      version: 1,
      description: "Audit an assigned artifact without changing it.",
      requiredCapabilities: ["repository.audit.v1"],
      actions: {
        "repository:read": "allow",
        "repository:write": "prohibit"
      },
      evidenceDuties: ["audit"],
      completionConditions: ["Report every material finding with evidence."]
    };
    const assignment = {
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
      assignedAt: "2030-01-01T00:00:00.000Z",
      endsAt: "2030-01-01T01:00:00.000Z"
    };

    expect(validateCapability(capability)).toBe(true);
    expect(validateRole(role)).toBe(true);
    expect(validateRole(assignment)).toBe(true);
    expect(validateRole({ ...assignment, endsAt: assignment.assignedAt })).toBe(false);
    expect(
      validateRole({
        ...role,
        actions: { "repository:read": ["allow", "prohibit"] }
      })
    ).toBe(false);
  });
  it("orders role assignments strictly before their end", () => {
    const validate = ajvWithSantyrVocabulary().compile(roleSchema);
    const assignment = {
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
      assignedAt: "2030-01-01T00:00:00.000Z",
      endsAt: "2030-01-01T00:00:00.000Z"
    };

    expect(validate(assignment)).toBe(false);
  });
});
