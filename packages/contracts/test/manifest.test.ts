import modelPolicySchema from "../schema/model-policy.schema.json" with { type: "json" };
import protocolManifestSchema from "../schema/protocol-manifest.schema.json" with { type: "json" };
import provisionerSchema from "../schema/provisioner.schema.json" with { type: "json" };
import { ajvWithSantyrVocabulary } from "./helpers/ajv.js";
import { describe, expect, it } from "vitest";

const digest = `sha256:${"0".repeat(64)}`;

describe("model, provisioning, and manifest schemas", () => {
  it("allows only policy-pinned templates and content-addressed manifests", () => {
    expect(modelPolicySchema.title).toBe("ModelPolicy");
    expect(provisionerSchema.title).toBe("ApprovedLaunchSpec");
    expect(protocolManifestSchema.title).toBe("ProtocolManifest");

    const ajv = ajvWithSantyrVocabulary();
    const validatePolicy = ajv.compile(modelPolicySchema);
    const validateLaunch = ajv.compile(provisionerSchema);
    const validateManifest = ajv.compile(protocolManifestSchema);
    const policy = {
      policyId: "model_policy_demo",
      version: 1,
      allowedModelIds: ["model_review"],
      allowedDataResidencies: ["local"],
      maximumConcurrency: 2,
      maximumCostUsdMicros: 1000000,
      requireFreshCapacity: true,
      requireReviewerModelDiversity: true
    };
    const launch = {
      launchId: "launch_demo",
      templateId: "template_codex_review_v1",
      projectId: "project_demo",
      taskId: "task_demo",
      roleAssignmentId: "assignment_demo",
      requestedByActorId: "agent_supervisor",
      supervisorFence: 3,
      modelPolicyId: "model_policy_demo",
      createdAt: "2030-01-01T00:00:00.000Z"
    };
    const manifest = {
      manifestVersion: 1,
      protocolVersion: "1.0.0",
      protocolDigest: digest,
      taskSchemaVersion: "1.0.0",
      taskSchemaDigest: digest,
      adapterApiVersion: "1.0.0",
      hexmemApiRange: { min: "1.0.0", maxExclusive: "2.0.0" },
      capabilities: ["coordination.tasks.v1"],
      generatedPointersDigest: digest
    };

    expect(validatePolicy(policy)).toBe(true);
    expect(validateLaunch(launch)).toBe(true);
    expect(validateLaunch({ ...launch, executable: "/bin/sh", argv: ["-c", "id"] })).toBe(false);
    expect(validateLaunch({ ...launch, env: { TOKEN: "secret" }, path: "/tmp" })).toBe(false);
    expect(validateManifest(manifest)).toBe(true);
    expect(
      validateManifest({
        ...manifest,
        hexmemApiRange: { min: "1.0.0+build.1", maxExclusive: "1.0.1" }
      })
    ).toBe(true);
    expect(
      validateManifest({
        ...manifest,
        hexmemApiRange: { min: "1.0.0+build.1", maxExclusive: "1.0.0+build.2" }
      })
    ).toBe(false);
    expect(
      validateManifest({
        ...manifest,
        hexmemApiRange: { min: "1.0.0-alpha.2", maxExclusive: "1.0.0-alpha.10" }
      })
    ).toBe(true);
    expect(
      validateManifest({ ...manifest, hexmemApiRange: { min: "1.0.0", maxExclusive: "1.0.0" } })
    ).toBe(false);
    expect(
      validateManifest({
        ...manifest,
        hexmemApiRange: { min: "1.0.0", maxExclusive: "1.0.0-alpha" }
      })
    ).toBe(false);
    expect(validateManifest({ ...manifest, protocolDigest: undefined })).toBe(false);
    expect(validateManifest({ ...manifest, protocolDigest: `sha256:${"A".repeat(64)}` })).toBe(
      false
    );
  });
  it("limits ordered API versions to supported SemVer syntax", () => {
    const versionPattern = new RegExp(protocolManifestSchema.$defs.version.pattern);
    expect(versionPattern.test("1.0.0-alpha.2")).toBe(true);
    expect(versionPattern.test("1.0.0+build.01")).toBe(true);
    expect(versionPattern.test("01.0.0")).toBe(false);
    expect(versionPattern.test("1.0.0-alpha..1")).toBe(false);
  });
});
