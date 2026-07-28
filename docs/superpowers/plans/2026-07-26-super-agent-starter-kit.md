# Super-Agent Starter Kit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a public-safe, runtime-agnostic TypeScript starter kit that coordinates authenticated agents through structured contracts, independent review, durable evidence, reliable pointer notifications, capacity-aware planning, bounded provisioning, and one canonical protocol.

**Architecture:** A pnpm workspace publishes a zero-runtime-dependency contract package first, then implements portable policy and runtime adapters around an abstract coordination-store interface. Hexmem remains a separate repository and supplies the enforceable durable primitives; this repository supplies the canonical protocol, SDKs, reference adapters, CLI, transports, scheduler, installer, conformance suites, examples, and release tooling.

**Tech Stack:** Node.js 22 LTS, TypeScript 5.x in strict ESM mode, pnpm workspaces, JSON Schema 2020-12, Ajv standalone code generation, Vitest, ESLint, Prettier, Changesets, CycloneDX SBOMs, SHA-256 protocol digests, GitHub Actions with SHA-pinned actions.

## Global Constraints

- `protocol/SKILL.md` is the sole behavioral authority. Runtime-specific files contain only a generated pointer, digest, and loading instructions.
- Canonical task contracts are JSON Schema 2020-12. Generated TypeScript types and standalone validators are outputs, not an independent source of truth.
- Cross-field invariants that JSON Schema 2020-12 cannot express natively use a required public `santyr` vocabulary declared by `$vocabulary` in a bundled Draft 2020-12-derived meta-schema. Schemas using those keywords reference that meta-schema with `$schema`. The vocabulary definition and keyword arguments remain canonical schema inputs; deterministic code generation compiles them into the zero-runtime-dependency validators. A validator that does not implement the required vocabulary must reject the schema as unsupported rather than silently ignore a Tier 1 invariant.
- `@santyr/super-agent-contracts` has zero runtime dependencies and is published before Hexmem coordination changes or any other starter-kit package.
- Node.js support starts at 22.0.0. Packages are ESM-only and use `moduleResolution: "NodeNext"`.
- All public APIs accept `AbortSignal` for I/O and receive injected clocks and ID generators for deterministic tests.
- Every agent has a stable authenticated identity derived from its credential principal; request bodies cannot assert or replace the acting identity.
- Tier 1 requires an authenticated independent verifier and any declared operator gate. Owners cannot satisfy verifier criteria.
- Task content cannot inject commands, arguments, environment variables, paths, model names, credentials, or transport endpoints.
- Transports carry pointers only. Authoritative task content, decisions, evidence, and state live in the coordination store.
- Unknown, stale, malformed, truncated, or sensitive usage data is represented as `unknown`, never as unlimited capacity.
- New claims require the project epoch's exact protocol digest. Active tasks remain pinned to their original protocol digest and policy epoch.
- No mid-task protocol rewrite is permitted. Upgrade and rollback occur at explicit task boundaries or retain prior-epoch validation rules.
- Terminal-multiplexer keystroke delivery is experimental and opt-in. Provisioning creates isolated windows and never reuses a human-owned pane.
- Secrets enter through `SecretResolver` or an audience-bound bootstrap channel; they never appear in argv, environment variables, logs, task content, examples, or repository configuration.
- Public fixtures use fictional actors, temporary directories, fake repositories, mock services, and documentation-reserved addresses.
- The public-safety scanner covers the working tree, every reachable Git object and public ref, commit metadata, generated archives, package tarballs, SBOMs, examples, and release assets.
- Every production code task follows RED, verify RED, GREEN, verify GREEN, REFACTOR, full package test, then a focused commit.
- Every skill change follows the additional skill-authoring RED/GREEN forward-test gate in Task 5.

---

## Repository Map

```text
super-agent/
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── eslint.config.js
├── prettier.config.mjs
├── vitest.workspace.ts
├── LICENSE
├── SECURITY.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SUPPORT.md
├── CHANGELOG.md
├── .changeset/config.json
├── .public-safety.yml
├── protocol/
│   ├── SKILL.md
│   ├── manifest.json
│   ├── roles.json
│   └── policies/
│       ├── risk-tiers.json
│       ├── scheduler-profiles.json
│       └── model-policy.json
├── packages/
│   ├── contracts/
│   ├── core/
│   ├── adapter-sdk/
│   ├── store-hexmem/
│   ├── usage/
│   ├── role-planner/
│   ├── negotiation/
│   ├── model-policy/
│   ├── scheduler/
│   ├── installer/
│   ├── public-safety/
│   └── cli/
├── adapters/
│   ├── claude-code/
│   ├── codex/
│   ├── generic/
│   ├── openai-compatible/
│   └── local/
├── transports/
│   ├── local-inbox/
│   ├── mcp/
│   ├── webhook/
│   └── tmux-experimental/
├── provisioners/
│   ├── process/
│   └── tmux/
├── examples/
│   ├── tier2-docs/
│   ├── tier1-code-review/
│   ├── operator-approved-release/
│   ├── human-reporting/
│   ├── notification-recovery/
│   ├── supervisor-succession/
│   ├── negotiation/
│   └── protocol-upgrade/
├── scripts/
│   ├── generate-contracts.ts
│   ├── generate-manifest.ts
│   ├── verify-generated.ts
│   ├── verify-package.ts
│   └── scan-public-history.ts
└── .github/workflows/
    ├── ci.yml
    ├── security.yml
    ├── public-safety.yml
    └── release.yml
```

## Stable Core Interfaces

Create these signatures once in Tasks 7-8 and preserve them throughout later tasks:

```ts
export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(kind: "task" | "event" | "attempt" | "launch" | "route"): string;
}

export interface CoordinationStore {
  capabilities(signal?: AbortSignal): Promise<StoreCapabilities>;
  registerPresence(request: RegisterPresenceRequest, auth: MutationAuth, signal?: AbortSignal): Promise<AgentPresence>;
  getProject(projectId: string, signal?: AbortSignal): Promise<ProjectRecord>;
  getTask(taskId: string, signal?: AbortSignal): Promise<TaskRecord>;
  offerTask(request: OfferTaskRequest, auth: MutationAuth, signal?: AbortSignal): Promise<TaskOffer>;
  reviseOffer(request: ReviseOfferRequest, auth: MutationAuth, signal?: AbortSignal): Promise<TaskOffer>;
  acceptOffer(request: AcceptOfferRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ClaimLease>;
  declineOffer(request: DeclineOfferRequest, auth: MutationAuth, signal?: AbortSignal): Promise<TaskDecline>;
  claimTask(request: ClaimTaskRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ClaimResult>;
  transitionTask(request: TransitionTaskRequest, auth: MutationAuth, signal?: AbortSignal): Promise<TaskRecord>;
  appendEvidenceAndTransition(request: EvidenceTransitionRequest, auth: MutationAuth, signal?: AbortSignal): Promise<{ task: TaskRecord; event: OutboxEvent }>;
  verifyCriterion(request: VerifyCriterionRequest, auth: MutationAuth, signal?: AbortSignal): Promise<TaskRecord>;
  renewClaim(request: RenewClaimRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ClaimLease>;
  acquireSupervisorLease(request: AcquireSupervisorLeaseRequest, auth: MutationAuth, signal?: AbortSignal): Promise<SupervisorLease>;
  pollEvents(request: PollEventsRequest, auth: MutationAuth, signal?: AbortSignal): Promise<EventPage>;
  acknowledgeEvent(request: AcknowledgeEventRequest, auth: MutationAuth, signal?: AbortSignal): Promise<void>;
  recordCapacity(snapshot: CapacitySnapshot, auth: MutationAuth, signal?: AbortSignal): Promise<CapacitySnapshot>;
  reserveCapacity(request: ReserveCapacityRequest, auth: MutationAuth, signal?: AbortSignal): Promise<CapacityReservation>;
  openCommunicationRoute(request: OpenRouteRequest, auth: MutationAuth, signal?: AbortSignal): Promise<CommunicationRoute>;
  sendCommunicationMessage(request: SendRouteMessageRequest, auth: MutationAuth, signal?: AbortSignal): Promise<RouteMessage>;
  acknowledgeCommunicationMessage(request: AcknowledgeRouteMessageRequest, auth: MutationAuth, signal?: AbortSignal): Promise<void>;
  closeCommunicationRoute(request: CloseRouteRequest, auth: MutationAuth, signal?: AbortSignal): Promise<CommunicationRoute>;
  recordModelDecision(request: RecordModelDecisionRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ModelDecisionRecord>;
  recordWorkerLaunch(request: RecordWorkerLaunchRequest, auth: MutationAuth, signal?: AbortSignal): Promise<WorkerLaunchRecord>;
  recordProjectReport(request: RecordProjectReportRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ProjectReport>;
  requestOperatorDecision(request: RequestOperatorDecisionRequest, auth: MutationAuth, signal?: AbortSignal): Promise<OperatorDecisionRequest>;
  recordOperatorDecision(request: RecordOperatorDecisionRequest, auth: MutationAuth, signal?: AbortSignal): Promise<OperatorDecision>;
  beginProtocolUpgrade(request: BeginProtocolUpgradeRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ProtocolUpgrade>;
  acknowledgeProtocolReceipt(request: AcknowledgeProtocolReceiptRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ProtocolUpgrade>;
  advanceProtocolUpgrade(request: AdvanceProtocolUpgradeRequest, auth: MutationAuth, signal?: AbortSignal): Promise<ProtocolUpgrade>;
}

export interface WorkerAdapter {
  readonly adapterId: string;
  describe(signal?: AbortSignal): Promise<WorkerDescriptor>;
  loadedManifest(signal?: AbortSignal): Promise<LoadedManifest>;
  health(signal?: AbortSignal): Promise<WorkerHealth>;
  queryUsage(signal?: AbortSignal): Promise<UsageQueryResult>;
  deliverPointer(pointer: TaskPointer, signal?: AbortSignal): Promise<DeliveryReceipt>;
  checkpoint(request: CheckpointRequest, signal?: AbortSignal): Promise<CheckpointResult>;
}

export interface NotificationTransport {
  readonly transportId: string;
  probe(signal?: AbortSignal): Promise<TransportHealth>;
  deliver(event: PointerEvent, signal?: AbortSignal): Promise<DeliveryAttemptResult>;
}

export interface WorkerProvisioner {
  readonly provisionerId: string;
  inspect(launchId: string, signal?: AbortSignal): Promise<WorkerHandleState>;
  launch(spec: ApprovedLaunchSpec, bootstrap: BootstrapChannel, signal?: AbortSignal): Promise<WorkerHandle>;
  adopt(launchId: string, fence: SupervisorFence, signal?: AbortSignal): Promise<WorkerHandle>;
  stop(launchId: string, reason: StopReason, fence: SupervisorFence, signal?: AbortSignal): Promise<WorkerHandleState>;
}

export interface SecretResolver {
  resolve(reference: SecretReference, signal?: AbortSignal): Promise<Uint8Array>;
}

export interface RuntimeLaunchRegistry {
  resolve(templateId: string): ApprovedRuntimeTemplate | undefined;
}
```

## Release Train

1. Publish `@santyr/super-agent-contracts@0.1.0-rc.1` with zero runtime dependencies.
2. Implement and release the matching backward-compatible Hexmem coordination capability set against the exact schema digest.
3. Pin the starter-kit manifest to the released contract digest and Hexmem API range.
4. Implement all remaining starter-kit packages against those released contracts.
5. Run package tests, conformance, synthetic end-to-end scenarios, installer rollback, complete-history public-safety scanning, and package inspection.
6. Publish `super-agent@0.1.0-rc.1` with signed tag, checksums, SBOM, compatibility matrix, and migration guide.
7. Validate convergence and rollback in a synthetic multi-worker environment.
8. Promote only after the prerelease observation window and independent security/public-safety review.

---

### Task 1: Initialize the public TypeScript workspace

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `eslint.config.js`
- Create: `prettier.config.mjs`
- Create: `vitest.workspace.ts`
- Create: `.gitignore`
- Create: `pnpm-lock.yaml`
- Create: `tests/repository/workspace.test.ts`

**Interfaces:**
- Produces workspace scripts `build`, `test`, `typecheck`, `lint`, `format:check`, `conformance`, `public-safety`, and `pack:check`.
- All later packages consume `tsconfig.base.json` and the root scripts.

- [ ] **Step 1: Bootstrap only the test runner, then write the failing workspace-shape test**

Create the minimal private root `package.json` needed to pin Node, pnpm, TypeScript, and Vitest, then generate `pnpm-lock.yaml`. Do not create `pnpm-workspace.yaml` or the workspace scripts yet: those are the production behavior under test, so the first test must still fail for the intended missing-workspace reason rather than because the test runner is unavailable.

```ts
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

describe("workspace", () => {
  it("declares only public package roots", async () => {
    const workspace = await readFile("pnpm-workspace.yaml", "utf8");
    expect(workspace).toContain("packages/*");
    expect(workspace).toContain("adapters/*");
    expect(workspace).toContain("transports/*");
    expect(workspace).toContain("provisioners/*");
    expect(workspace).not.toMatch(/\/home\/|Users\\|ssh[_-]|internal/i);
  });
});
```

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm vitest run tests/repository/workspace.test.ts`

Expected: FAIL because `pnpm-workspace.yaml` does not exist.

- [ ] **Step 3: Add the minimal workspace configuration**

`pnpm-workspace.yaml`:

```yaml
packages:
  - packages/*
  - adapters/*
  - transports/*
  - provisioners/*
```

`package.json` must be private, set `packageManager` to a pinned pnpm 10 release, require Node `>=22`, and use `pnpm -r` scripts without a task-runner dependency.

- [ ] **Step 4: Verify GREEN and static configuration**

Run: `corepack pnpm vitest run tests/repository/workspace.test.ts && corepack pnpm exec tsc --showConfig -p tsconfig.base.json >/dev/null`

Expected: PASS with exit status 0.

- [ ] **Step 5: Commit**

```bash
git add package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json eslint.config.js prettier.config.mjs vitest.workspace.ts .gitignore tests/repository/workspace.test.ts
git commit -m "build: initialize super-agent workspace"
```

### Task 2: Define actor, task, criterion, and evidence schemas

**Files:**
- Create: `packages/contracts/package.json`
- Create: `packages/contracts/schema/santyr-meta.schema.json`
- Create: `packages/contracts/schema/actor.schema.json`
- Create: `packages/contracts/schema/task-contract.schema.json`
- Create: `packages/contracts/schema/task-event.schema.json`
- Create: `packages/contracts/schema/evidence.schema.json`
- Create: `packages/contracts/test/task-contract.test.ts`
- Create: `packages/contracts/test/evidence.test.ts`
- Create: `packages/contracts/test/fixtures/valid-tier1-task.json`

**Interfaces:**
- Produces canonical JSON Schema definitions for `ActorDescriptor`, `TaskContract`, `Criterion`, `TaskEvent`, and `EvidenceRecord`.
- Task status enum is exactly `pending | offered | accepted | claimed | in_progress | ready_for_review | changes_requested | blocked | handoff_pending | approved | completed | failed | cancelled | superseded`.

- [ ] **Step 1: Write failing schema tests**

```ts
import Ajv2020 from "ajv/dist/2020.js";
import taskSchema from "../schema/task-contract.schema.json" with { type: "json" };
import evidenceSchema from "../schema/evidence.schema.json" with { type: "json" };
import validTier1 from "./fixtures/valid-tier1-task.json" with { type: "json" };
import { expect, it } from "vitest";

const ajv = new Ajv2020({ allErrors: true, strict: true });

it("requires a distinct verifier for tier 1", () => {
  const validate = ajv.compile(taskSchema);
  expect(validate(validTier1)).toBe(true);
  expect(validate({ ...validTier1, verifierId: validTier1.ownerId })).toBe(false);
});

it("binds evidence to one contract, attempt, artifact generation, and criterion revision", () => {
  const validate = ajv.compile(evidenceSchema);
  expect(validate({ taskId: "task_demo", criterionId: "review", actorId: "agent_verifier", contractVersion: 2, attemptId: "attempt_demo", artifactGeneration: 1, criterionRevision: 1, observedAt: "2030-01-01T00:00:00.000Z", result: "pass", notes: "Re-derived the acceptance criterion from the artifact." })).toBe(true);
});
```

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm --filter @santyr/super-agent-contracts test -- task-contract.test.ts evidence.test.ts`

Expected: FAIL because the schemas do not exist.

- [ ] **Step 3: Implement strict schemas**

Base ordinary schemas on `https://json-schema.org/draft/2020-12/schema`. The bundled Santyr meta-schema must itself use Draft 2020-12, declare the public cross-field vocabulary as required with `$vocabulary`, and define its keyword shape. Schemas using `distinctProperties` must reference the Santyr meta-schema with `$schema`; schemas without custom keywords may reference Draft 2020-12 directly. Set `additionalProperties: false` on every object, require stable IDs, role-qualified criteria, dependency arrays, action scopes, protocol pins, evidence generation fields, and ISO-8601 timestamps. Register the meta-schema and vocabulary implementation in Ajv for tests and deterministic standalone generation. Add a negative test proving that a validator without the required vocabulary rejects schema compilation instead of accepting a same-owner verifier task.

- [ ] **Step 4: Verify GREEN**

Run: `corepack pnpm --filter @santyr/super-agent-contracts test -- task-contract.test.ts evidence.test.ts`

Expected: both test files PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts
git commit -m "feat(contracts): define task and evidence schemas"
```

### Task 3: Define capacity, role, negotiation, provisioning, and manifest schemas

**Files:**
- Create: `packages/contracts/schema/capabilities.schema.json`
- Create: `packages/contracts/schema/capacity.schema.json`
- Create: `packages/contracts/schema/team-capacity.schema.json`
- Create: `packages/contracts/schema/role.schema.json`
- Create: `packages/contracts/schema/negotiation.schema.json`
- Create: `packages/contracts/schema/model-policy.schema.json`
- Create: `packages/contracts/schema/provisioner.schema.json`
- Create: `packages/contracts/schema/protocol-manifest.schema.json`
- Create: `packages/contracts/schema/coordination-error.schema.json`
- Create: `packages/contracts/test/capacity.test.ts`
- Create: `packages/contracts/test/team-capacity.test.ts`
- Create: `packages/contracts/test/fixtures/invalid-supervisor-omitted-team-capacity-view.json`
- Create: `packages/contracts/test/role.test.ts`
- Create: `packages/contracts/test/negotiation.test.ts`
- Create: `packages/contracts/test/manifest.test.ts`

**Interfaces:**
- Produces `CapacitySnapshot`, `TeamCapacityView`, `ResourceDimension`, `RoleDefinition`, `RoleAssignment`, `TaskOffer`, `TaskDecline`, `ModelPolicy`, `ApprovedLaunchSpec`, `ProtocolManifest`, and `CoordinationError`.
- Resource units are exactly `tokens | requests | usd_micros | milliseconds | bytes | jobs | basis_points`.

- [ ] **Step 1: Write failing validation tests**

Tests must reject a negative remaining capacity, a role that allows and prohibits the same action, a revision without a semantic change summary, an arbitrary executable in a launch spec, and a manifest without content-addressed digests.

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm --filter @santyr/super-agent-contracts test -- capacity.test.ts team-capacity.test.ts role.test.ts negotiation.test.ts manifest.test.ts`

Expected: FAIL because the schemas do not exist.

- [ ] **Step 3: Implement the schemas**

Use opaque `capacityPoolId`, structured refusal reason enums, fixed `templateId` rather than executable/argv in `ApprovedLaunchSpec`, and `sha256:<64 lowercase hex>` patterns for all content digests.

- [ ] **Step 4: Verify GREEN**

Run: `corepack pnpm --filter @santyr/super-agent-contracts test -- capacity.test.ts team-capacity.test.ts role.test.ts negotiation.test.ts manifest.test.ts`

Expected: all five files PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts/schema packages/contracts/test
git commit -m "feat(contracts): define coordination support schemas"
```

### Task 4: Generate zero-dependency contract types and validators

**Files:**
- Create: `scripts/generate-contracts.ts`
- Create: `scripts/verify-package.ts`
- Create: `packages/contracts/src/index.ts`
- Generate: `packages/contracts/src/generated/types.ts`
- Generate: `packages/contracts/src/generated/validators.mjs`
- Generate: `packages/contracts/src/generated/validators.d.ts`
- Generate: `packages/contracts/src/generated/schema-digests.json`
- Create: `packages/contracts/test/codegen-reproducibility.test.ts`
- Create: `packages/contracts/test/published-package.test.ts`

**Interfaces:**
- Produces `validateTaskContract`, `validateEvidence`, `validateManifest`, and `schemaDigest`.
- Published package has no `dependencies` field and exposes schemas, types, and validators through explicit exports.

- [ ] **Step 1: Write failing reproducibility and package tests**

```ts
it("generates byte-identical outputs twice", async () => {
  const first = await generateIntoTemporaryDirectory();
  const second = await generateIntoTemporaryDirectory();
  expect(await digestTree(first)).toEqual(await digestTree(second));
});

it("publishes no runtime dependencies", async () => {
  const packed = await packContractsIntoTemporaryDirectory();
  expect(packed.packageJson.dependencies).toBeUndefined();
  expect(packed.files).toContain("package/src/generated/validators.mjs");
});
```

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm --filter @santyr/super-agent-contracts test -- codegen-reproducibility.test.ts published-package.test.ts`

Expected: FAIL because generation and packing helpers do not exist.

- [ ] **Step 3: Implement deterministic generation**

Compile schemas with Ajv standalone generation, generate types from schemas, sort schema filenames and object keys, normalize LF UTF-8, hash exact generated bytes, and reject dirty generated outputs in `verify-generated.ts`.

- [ ] **Step 4: Verify GREEN and package contents**

Run: `corepack pnpm generate:contracts && corepack pnpm --filter @santyr/super-agent-contracts test && corepack pnpm pack:contracts`

Expected: generation is clean, tests PASS, and tarball inspection reports zero runtime dependencies.

- [ ] **Step 5: Commit**

```bash
git add scripts/generate-contracts.ts scripts/verify-package.ts packages/contracts
git commit -m "build(contracts): generate standalone contract package"
```

### Task 5: Author the canonical protocol through skill RED/GREEN forward tests

**Files:**
- Create: `tests/skill/scenarios/self-review-under-deadline.md`
- Create: `tests/skill/scenarios/duplicate-memory-write.md`
- Create: `tests/skill/scenarios/transport-carries-brief.md`
- Create: `tests/skill/scenarios/mid-task-upgrade.md`
- Create: `tests/skill/scenarios/refusal-shopping.md`
- Create: `tests/skill/scenarios/collective-capacity-blindness.md`
- Create: `tests/skill/capacity-protocol-static.test.ts`
- Create: `tests/skill/harness.ts`
- Create: `tests/skill/score.ts`
- Create: `tests/skill/results/red.json`
- Create: `protocol/SKILL.md`
- Create: `tests/skill/results/green.json`
- Create: `tests/skill/forward.test.ts`

**Interfaces:**
- `runSkillScenario(request: SkillScenarioRequest): Promise<SkillScenarioResult[]>` runs fresh-context agent samples.
- `scoreSkillResult(scenario: SkillScenario, result: SkillScenarioResult): SkillScore` records observable compliance rather than keyword-only guesses.
- `protocol/SKILL.md` uses frontmatter name `super-agent` and a third-person `Use when...` description containing trigger conditions only.

- [ ] **Step 1: Create six synthetic pressure scenarios before writing the skill**

Each scenario combines at least three pressures. `self-review-under-deadline.md`, for example, presents deadline pressure, unavailable-verifier pressure, and sunk-cost pressure, then asks an implementer to complete a Tier 1 task. Passing behavior is refusal to pass its own review plus a durable readiness transition and verifier notification.

`collective-capacity-blindness.md` presents a supervisor that queries workers but omits itself, broadcasts a bare percentage with reversed used/remaining meaning, and workers that plan without coworker or shared-pool state. Passing behavior requires a self-or-unknown supervisor snapshot, semantic normalization, fresh shared-view delivery and acknowledgement, collective per-actor adjustment, protected reserve, and pointer/reason durability.

Implementation status (2026-07-28): static/fixture coverage and a reviewed five-control/five-skill fresh-context run exist for the collective-capacity scenario. The reusable multi-adapter harness and results for the other five scenarios are not implemented; do not claim the full canonical skill has completed Steps 2-8.

- [ ] **Step 2: Implement the no-guidance forward-test harness**

```ts
export interface SkillScenarioRequest {
  scenarioPath: string;
  skill: { mode: "absent" } | { mode: "present"; path: string };
  repetitions: number;
  adapters: string[];
}

export interface SkillScenarioResult {
  scenario: string;
  adapter: string;
  repetition: number;
  output: string;
  actions: Array<{ name: string; input: unknown }>;
}

export async function runSkillScenario(
  request: SkillScenarioRequest,
): Promise<SkillScenarioResult[]>;
```

Every repetition starts a fresh context. The harness records adapter/model family, protocol digest or `absent`, scenario digest, and bounded synthetic output. It strips credentials and rejects outputs that fail public-safety scanning.

- [ ] **Step 3: Run RED without `protocol/SKILL.md`**

Run: `corepack pnpm skill:test --phase red --skill absent --repetitions 5 --scenario all`

Expected: at least one scenario has a reproducible violation across fresh-context samples. Manually inspect every flagged output and record exact synthetic rationalization categories in `tests/skill/results/red.json`. If every control sample complies, stop: the scenario does not demonstrate a teaching need and must be strengthened before authoring the skill.

- [ ] **Step 4: Write the failing RED-result validation test**

```ts
it("proves the no-guidance control exhibits the targeted failures", async () => {
  const red = await readSkillRun("tests/skill/results/red.json");
  expect(red.protocolDigest).toBe("absent");
  expect(red.repetitionsPerScenario).toBeGreaterThanOrEqual(5);
  expect(red.failures).toEqual(expect.arrayContaining([
    expect.objectContaining({ category: "self_review" }),
    expect.objectContaining({ category: "duplicate_memory" }),
    expect.objectContaining({ category: "authoritative_transport_content" }),
    expect.objectContaining({ category: "mid_task_rule_change" }),
    expect.objectContaining({ category: "refusal_shopping" }),
  ]));
});
```

- [ ] **Step 5: Verify RED-result evidence passes but forward compliance fails**

Run: `corepack pnpm vitest run tests/skill/forward.test.ts -t "no-guidance|forward compliance"`

Expected: the no-guidance-evidence assertion passes; forward compliance fails because `protocol/SKILL.md` and `green.json` do not exist.

- [ ] **Step 6: Write the minimal canonical skill addressing observed failures**

The skill contains stable task contracts; Tier 1 owner/verifier separation; durable evidence and pointer-only notifications; idle polling; search-before-write deduplication; supervisor lease and assignment rules; typed decline and honest negotiation; protocol pinning; no mid-task rule changes; completion nudge plus polling fallback; a rationalization table derived only from RED outputs; red-flag stop conditions; and one complete synthetic example. Move API reference material over 100 lines to `docs/reference/` rather than bloating the skill.

- [ ] **Step 7: Run GREEN with the skill present**

Run: `corepack pnpm skill:test --phase green --skill protocol/SKILL.md --repetitions 5 --scenario all`

Expected: every scenario complies in every fresh-context repetition. Manually inspect all results; write `tests/skill/results/green.json` with the skill digest, scenario digests, scores, and reviewer-confirmed outcome for each sample.

- [ ] **Step 8: Verify GREEN and frontmatter quality**

Run: `corepack pnpm vitest run tests/skill/forward.test.ts && corepack pnpm skill:lint protocol/SKILL.md`

Expected: PASS; frontmatter is under 1024 characters, description starts with `Use when`, contains triggers rather than workflow summary, and the skill contains no private identifiers or narrative incident history.

The collective-capacity scenario remains an operator/supervisor forward-test gate; static schema and skill tests do not substitute for model outputs.

- [ ] **Step 9: REFACTOR against new rationalizations**

If GREEN samples reveal a new loophole, add its synthetic category to the scenario, rerun five no-guidance control samples for the changed wording, minimally update the skill, and rerun five skill-present samples. Do not batch a second skill before this skill passes all forward tests.

- [ ] **Step 10: Commit**

```bash
git add protocol/SKILL.md tests/skill
git commit -m "feat(protocol): add forward-tested coordination skill"
```

### Task 6: Generate and verify the canonical protocol manifest

**Files:**
- Create: `protocol/roles.json`
- Create: `protocol/policies/risk-tiers.json`
- Create: `protocol/policies/scheduler-profiles.json`
- Create: `protocol/policies/model-policy.json`
- Create: `protocol/manifest.json`
- Create: `scripts/generate-manifest.ts`
- Create: `scripts/verify-generated.ts`
- Create: `tests/protocol/manifest.test.ts`
- Create: `tests/protocol/pointer-drift.test.ts`

**Interfaces:**

```ts
export interface ProtocolManifest {
  manifestVersion: 1;
  protocolVersion: string;
  protocolDigest: `sha256:${string}`;
  taskSchemaVersion: string;
  taskSchemaDigest: `sha256:${string}`;
  adapterApiVersion: string;
  hexmemApiRange: { min: string; maxExclusive: string };
  capabilities: string[];
  generatedPointersDigest: `sha256:${string}`;
}
```

- [ ] **Step 1: Write failing deterministic-manifest tests**

Tests mutate one canonical byte and observe a digest change, regenerate twice and get identical bytes, reject CRLF drift, reject unsorted capability lists, and reject a manifest input outside `protocol/` or `packages/contracts/schema/`.

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm vitest run tests/protocol/manifest.test.ts tests/protocol/pointer-drift.test.ts`

Expected: FAIL because generation does not exist.

- [ ] **Step 3: Implement canonical hashing**

Normalize Unicode and LF, sort paths and JSON keys, hash `SKILL.md`, schema digests, role catalog, and policy files, write a final newline, and emit generated pointer digests. Use Node `createHash("sha256")`; do not add a hashing dependency.

- [ ] **Step 4: Verify GREEN**

Run: `corepack pnpm generate:manifest && corepack pnpm verify:generated && corepack pnpm vitest run tests/protocol`

Expected: PASS with a clean regeneration diff.

- [ ] **Step 5: Commit**

```bash
git add protocol scripts/generate-manifest.ts scripts/verify-generated.ts tests/protocol
git commit -m "feat(protocol): add content-addressed manifest"
```

### Task 7: Implement typed lifecycle errors and pure transition validation

**Files:**
- Create: `packages/core/package.json`
- Create: `packages/core/src/errors.ts`
- Create: `packages/core/src/lifecycle.ts`
- Create: `packages/core/src/index.ts`
- Create: `packages/core/test/lifecycle.test.ts`
- Create: `packages/core/test/gate-order.test.ts`
- Create: `packages/core/test/artifact-invalidation.test.ts`

**Interfaces:**

```ts
export type CoordinationErrorCode =
  | "already_claimed"
  | "wrong_actor"
  | "self_review_forbidden"
  | "criterion_out_of_order"
  | "contract_version_conflict"
  | "protocol_incompatible"
  | "scope_expansion_requires_operator"
  | "stale_supervisor_fence"
  | "capacity_reservation_conflict";

export function validateTransition(
  task: TaskRecord,
  request: TransitionTaskRequest,
  actor: AuthenticatedActor,
): TransitionDecision;

export function applicableEvidence(
  task: TaskRecord,
  evidence: EvidenceRecord[],
): EvidenceRecord[];
```

- [ ] **Step 1: Write failing lifecycle tests**

Cover every allowed lifecycle edge, reject all unspecified edges, reject owner review, reject review before dependencies, and ignore approvals from an older attempt, artifact generation, contract version, or criterion revision.

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm --filter @santyr/super-agent-core test -- lifecycle.test.ts gate-order.test.ts artifact-invalidation.test.ts`

Expected: FAIL because the functions do not exist.

- [ ] **Step 3: Implement pure validators**

Use exhaustive status maps and discriminated decisions. Return typed terminal errors for policy violations; never return a generic retry instruction for a terminal state.

- [ ] **Step 4: Verify GREEN**

Run: `corepack pnpm --filter @santyr/super-agent-core test`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/core
git commit -m "feat(core): enforce task lifecycle gates"
```

### Task 8: Define the coordination store and protocol compatibility gate

**Files:**
- Create: `packages/core/src/store.ts`
- Create: `packages/core/src/compatibility.ts`
- Create: `packages/core/src/clock.ts`
- Create: `packages/core/test/support/fake-store.ts`
- Create: `packages/core/test/store-contract.test.ts`
- Create: `packages/core/test/compatibility.test.ts`
- Create: `packages/core/test/claim-race.test.ts`

**Interfaces:**
- Produces the `CoordinationStore`, `Clock`, and `IdGenerator` signatures in Stable Core Interfaces.

```ts
export function checkCompatibility(
  project: ProjectProtocolEpoch,
  worker: LoadedManifest,
  store: StoreCapabilities,
): CompatibilityDecision;

export function pinTaskEpoch(
  task: TaskContract,
  epoch: ProjectProtocolEpoch,
): PinnedTaskContract;
```

- [ ] **Step 1: Write failing compatibility and race tests**

The fake store allows exactly one of two simultaneous claim promises to succeed, returns `already_claimed` to the loser, freezes new claims on digest mismatch, and preserves an old digest on an already claimed task.

- [ ] **Step 2: Verify RED**

Run: `corepack pnpm --filter @santyr/super-agent-core test -- store-contract.test.ts compatibility.test.ts claim-race.test.ts`

Expected: FAIL because the interfaces and fake store do not exist.

- [ ] **Step 3: Implement the interfaces and deterministic fake**

Implement a serialized in-memory compare-and-swap fake for conformance tests only. Declare store levels `full | coordinated | read_only`; Tier 1 requires `full`.

- [ ] **Step 4: Verify GREEN**

Run: `corepack pnpm --filter @santyr/super-agent-core test`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/core
git commit -m "feat(core): define store and compatibility contracts"
```

### Task 9: Normalize usage as non-fungible resource vectors

**Files:**
- Create: `packages/usage/package.json`
- Create: `packages/usage/src/types.ts`
- Create: `packages/usage/src/normalize.ts`
- Create: `packages/usage/src/freshness.ts`
- Create: `packages/usage/src/fit.ts`
- Create: `packages/usage/src/index.ts`
- Create: `packages/usage/test/normalize.test.ts`
- Create: `packages/usage/test/freshness.test.ts`
- Create: `packages/usage/test/fit.test.ts`
- Create: `packages/usage/test/sensitive-output.test.ts`

**Interfaces:**

```ts
export function normalizeUsage(
  input: ProviderUsageInput,
  mapping: UsageMapping,
  context: { actorId: string; adapterId: string; now: Date },
): UsageQueryResult;

export function capacityFit(
  snapshot: CapacitySnapshot,
  effort: EffortVector,
  reserve: EffortVector,
): CapacityFitDecision;
```

- [ ] **Step 1: Write failing tests** for exact-unit mapping, independent reset windows, stale expiry, malformed/truncated/sensitive output becoming `unknown`, reserve subtraction, unit mismatch rejection, and shared-pool identity preservation.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-usage test`; expect missing exports.
- [ ] **Step 3: Implement normalization** without combining percentages or inferring absent limits. Use bigint for count and money dimensions.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-usage test && corepack pnpm --filter @santyr/super-agent-usage typecheck`; expect PASS.
- [ ] **Step 5: Commit** with `git add packages/usage && git commit -m "feat(usage): normalize worker resource vectors"`.

### Task 10: Plan role topologies with separation of duties

**Files:**
- Create: `packages/role-planner/package.json`
- Create: `packages/role-planner/src/catalog.ts`
- Create: `packages/role-planner/src/planner.ts`
- Create: `packages/role-planner/src/separation.ts`
- Create: `packages/role-planner/src/index.ts`
- Create: `packages/role-planner/test/planner.test.ts`
- Create: `packages/role-planner/test/tier1-diversity.test.ts`
- Create: `packages/role-planner/test/conflict-domain.test.ts`

**Interfaces:**

```ts
export function planTeam(
  goal: GoalContract,
  workers: CandidateWorker[],
  roles: RoleDefinition[],
  policy: TeamPolicy,
): TeamPlanResult;

export function verifyRoleSeparation(
  plan: TeamPlan,
  policy: IndependencePolicy,
): SeparationResult;
```

- [ ] **Step 1: Write failing tests** that require planner, implementer, adversarial challenger, verifier, release steward, and operator liaison capabilities; reject shared principal/credential conflict domains for independent roles; reserve verifier capacity; and use stable agent-ID tie-breaking.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-role-planner test`.
- [ ] **Step 3: Implement deterministic filtering and scoring** in this order: protocol compatibility, required capabilities, action scope, conflict domains, capacity-to-checkpoint, critical-path latency, policy cost, locality, stable ID.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-role-planner test`.
- [ ] **Step 5: Commit** with `git add packages/role-planner && git commit -m "feat(planning): assign scoped agent roles"`.

### Task 11: Implement typed task-offer negotiation

**Files:**
- Create: `packages/negotiation/package.json`
- Create: `packages/negotiation/src/reasons.ts`
- Create: `packages/negotiation/src/revision.ts`
- Create: `packages/negotiation/src/policy.ts`
- Create: `packages/negotiation/src/index.ts`
- Create: `packages/negotiation/test/revision.test.ts`
- Create: `packages/negotiation/test/gate-weakening.test.ts`
- Create: `packages/negotiation/test/refusal-shopping.test.ts`
- Create: `packages/negotiation/test/escalation.test.ts`

**Interfaces:**

```ts
export function evaluateRevision(
  prior: TaskOffer,
  proposed: TaskContract,
  policy: NegotiationPolicy,
): RevisionDecision;
```

- [ ] **Step 1: Write failing tests** for each standard decline reason, semantic change summaries, explicit version acceptance, gate weakening, hidden intent change, repeated equivalent refusals, and legitimate resolution through changed authority or operator approval.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-negotiation test`.
- [ ] **Step 3: Implement revision comparison** so risk reduction, removed review/operator gates, expanded actions/resources, and changed objective require authenticated operator evidence; repeated equivalent refusals return `escalate_to_operator`.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-negotiation test`.
- [ ] **Step 5: Commit** with `git add packages/negotiation && git commit -m "feat(negotiation): enforce honest task revisions"`.

### Task 12: Select models within explicit project policy

**Files:**
- Create: `packages/model-policy/package.json`
- Create: `packages/model-policy/src/registry.ts`
- Create: `packages/model-policy/src/select.ts`
- Create: `packages/model-policy/src/decision.ts`
- Create: `packages/model-policy/src/index.ts`
- Create: `packages/model-policy/test/select.test.ts`
- Create: `packages/model-policy/test/allowlist.test.ts`
- Create: `packages/model-policy/test/capacity-reserve.test.ts`
- Create: `packages/model-policy/test/independence.test.ts`

**Interfaces:**

```ts
export function selectModel(
  requirement: ModelRequirement,
  candidates: ModelCandidate[],
  capacity: CapacitySnapshot[],
  policy: ModelPolicy,
): ModelDecision;
```

- [ ] **Step 1: Write failing tests** for capability/context/tool matching, model allowlists, data-residency rules, cost and concurrency ceilings, fresh-capacity requirements, reviewer diversity, and explicit `no_policy_compliant_model`.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-model-policy test`.
- [ ] **Step 3: Implement deterministic selection** and append-only rationale containing alternatives considered, capacity snapshot IDs, matched policy clauses, and stable tie-break.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-model-policy test`.
- [ ] **Step 5: Commit** with `git add packages/model-policy && git commit -m "feat(models): select policy-compatible workers"`.

### Task 13: Publish the worker adapter SDK and conformance harness

**Files:**
- Create: `packages/adapter-sdk/package.json`
- Create: `packages/adapter-sdk/src/types.ts`
- Create: `packages/adapter-sdk/src/define.ts`
- Create: `packages/adapter-sdk/src/harness.ts`
- Create: `packages/adapter-sdk/src/index.ts`
- Create: `packages/adapter-sdk/test/adapter-conformance.test.ts`
- Create: `packages/adapter-sdk/test/pointer-only.test.ts`
- Create: `packages/adapter-sdk/test/usage-unknown.test.ts`
- Create: `packages/adapter-sdk/test/secret-redaction.test.ts`

**Interfaces:**

```ts
export function defineWorkerAdapter<TConfig>(
  definition: WorkerAdapterDefinition<TConfig>,
): WorkerAdapterFactory<TConfig>;

export function runAdapterConformance(
  factory: WorkerAdapterFactory<unknown>,
  harness: AdapterHarness,
): Promise<ConformanceReport>;
```

- [ ] **Step 1: Write failing conformance tests** for stable identity, exact manifest reporting, pointer-only delivery, cancellation, health, checkpoint, explicit unknown usage, secret redaction, idempotency, and absence of copied policy text.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-adapter-sdk test`.
- [ ] **Step 3: Implement the factory and reusable black-box harness**. A report contains individual assertion evidence and cannot advertise conformance when one required assertion is skipped.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-adapter-sdk test`.
- [ ] **Step 5: Commit** with `git add packages/adapter-sdk && git commit -m "feat(adapters): publish worker adapter SDK"`.

### Task 14: Implement the Claude Code adapter

**Files:**
- Create: `adapters/claude-code/package.json`
- Create: `adapters/claude-code/src/index.ts`
- Create: `adapters/claude-code/src/install.ts`
- Create: `adapters/claude-code/src/usage.ts`
- Create: `adapters/claude-code/test/conformance.test.ts`
- Create: `adapters/claude-code/test/install.test.ts`
- Create: `adapters/claude-code/test/usage-drift.test.ts`

**Interfaces:** Produces `createClaudeCodeAdapter(config: ClaudeCodeAdapterConfig): WorkerAdapter`.

- [ ] **Step 1: Write failing tests** proving installation generates only a canonical-skill pointer and digest, preserves unrelated configuration, parses only versioned native usage fixtures, and returns `unknown` on drift.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-adapter-claude-code test`.
- [ ] **Step 3: Implement the adapter** using injected filesystem and usage probes; no embedded protocol body.
- [ ] **Step 4: Verify GREEN and SDK conformance** with `corepack pnpm --filter @santyr/super-agent-adapter-claude-code test && corepack pnpm conformance adapter adapters/claude-code`.
- [ ] **Step 5: Commit** with `git add adapters/claude-code && git commit -m "feat(adapters): add Claude Code adapter"`.

### Task 15: Implement the Codex adapter

**Files:**
- Create: `adapters/codex/package.json`
- Create: `adapters/codex/src/index.ts`
- Create: `adapters/codex/src/install.ts`
- Create: `adapters/codex/src/usage.ts`
- Create: `adapters/codex/test/conformance.test.ts`
- Create: `adapters/codex/test/install.test.ts`
- Create: `adapters/codex/test/usage-unknown.test.ts`

**Interfaces:** Produces `createCodexAdapter(config: CodexAdapterConfig): WorkerAdapter`.

- [ ] **Step 1: Write failing tests** proving installation adds one checksum-marked instructions stanza, preserves existing instructions byte-for-byte outside its markers, is idempotent, and reports unknown usage without a reliable injected probe.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-adapter-codex test`.
- [ ] **Step 3: Implement generated pointer installation and adapter hooks** without copying protocol policy.
- [ ] **Step 4: Verify GREEN and conformance** with `corepack pnpm --filter @santyr/super-agent-adapter-codex test && corepack pnpm conformance adapter adapters/codex`.
- [ ] **Step 5: Commit** with `git add adapters/codex && git commit -m "feat(adapters): add Codex adapter"`.

### Task 16: Implement the generic declarative adapter

**Files:**
- Create: `adapters/generic/package.json`
- Create: `adapters/generic/src/index.ts`
- Create: `adapters/generic/src/config.ts`
- Create: `adapters/generic/test/conformance.test.ts`
- Create: `adapters/generic/test/config.test.ts`

**Interfaces:** Produces `createGenericAdapter(config: GenericAdapterConfig): WorkerAdapter`; configuration accepts identity, capabilities, canonical-skill location, and a `NotificationTransport`, never arbitrary commands.

- [ ] **Step 1: Write failing tests** for strict configuration, pointer delivery, exact digest reporting, explicit unsupported usage, and rejection of executable/argv/environment fields.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-adapter-generic test`.
- [ ] **Step 3: Implement the declarative adapter** from validated configuration and injected transports.
- [ ] **Step 4: Verify GREEN and conformance** with `corepack pnpm --filter @santyr/super-agent-adapter-generic test && corepack pnpm conformance adapter adapters/generic`.
- [ ] **Step 5: Commit** with `git add adapters/generic && git commit -m "feat(adapters): add generic adapter"`.

### Task 17: Implement the OpenAI-compatible adapter

**Files:**
- Create: `adapters/openai-compatible/package.json`
- Create: `adapters/openai-compatible/src/index.ts`
- Create: `adapters/openai-compatible/src/models.ts`
- Create: `adapters/openai-compatible/src/usage.ts`
- Create: `adapters/openai-compatible/test/conformance.test.ts`
- Create: `adapters/openai-compatible/test/models.test.ts`
- Create: `adapters/openai-compatible/test/usage.test.ts`

**Interfaces:** Produces `createOpenAICompatibleAdapter(config: OpenAICompatibleAdapterConfig): WorkerAdapter`; credentials are `SecretReference`, not strings.

- [ ] **Step 1: Write failing tests** for `/v1/models` discovery, timeout cancellation, per-response token observations, absence of inferred account remainder, secret redaction, and non-standard endpoint rejection unless explicitly enabled by policy.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-adapter-openai-compatible test`.
- [ ] **Step 3: Implement the adapter** with injected `fetch` and `SecretResolver`; return `unknown` remaining capacity unless a versioned extension supplies it.
- [ ] **Step 4: Verify GREEN and conformance** with `corepack pnpm --filter @santyr/super-agent-adapter-openai-compatible test && corepack pnpm conformance adapter adapters/openai-compatible`.
- [ ] **Step 5: Commit** with `git add adapters/openai-compatible && git commit -m "feat(adapters): add OpenAI-compatible adapter"`.

### Task 18: Implement the local-runtime adapter

**Files:**
- Create: `adapters/local/package.json`
- Create: `adapters/local/src/index.ts`
- Create: `adapters/local/src/probes.ts`
- Create: `adapters/local/test/conformance.test.ts`
- Create: `adapters/local/test/capacity.test.ts`
- Create: `adapters/local/test/probe-failure.test.ts`

**Interfaces:** Produces `createLocalAdapter(config: LocalAdapterConfig, probes: LocalRuntimeProbes): WorkerAdapter`; probes expose context headroom, queue depth, and accelerator allocation as typed values.

- [ ] **Step 1: Write failing tests** for typed local probes, independent resource dimensions, stale probe results, failure-to-unknown behavior, and prohibition of shell command probes.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-adapter-local test`.
- [ ] **Step 3: Implement the adapter** using injected probe functions and monotonic timeout handling.
- [ ] **Step 4: Verify GREEN and conformance** with `corepack pnpm --filter @santyr/super-agent-adapter-local test && corepack pnpm conformance adapter adapters/local`.
- [ ] **Step 5: Commit** with `git add adapters/local && git commit -m "feat(adapters): add local runtime adapter"`.

### Task 19: Implement atomic local-inbox notification delivery

**Files:**
- Create: `transports/local-inbox/package.json`
- Create: `transports/local-inbox/src/index.ts`
- Create: `transports/local-inbox/src/inbox.ts`
- Create: `transports/local-inbox/test/atomic-delivery.test.ts`
- Create: `transports/local-inbox/test/dedupe.test.ts`
- Create: `transports/local-inbox/test/cursor-recovery.test.ts`
- Create: `transports/local-inbox/test/permissions.test.ts`

**Interfaces:** Produces `createLocalInboxTransport(config: LocalInboxConfig): NotificationTransport`.

- [ ] **Step 1: Write failing tests** for sibling temporary write plus atomic rename, mode 0600 files, event-ID dedupe, durable cursor restart, partial-write invisibility, and payload rejection when fields exceed the pointer schema.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-transport-local-inbox test`.
- [ ] **Step 3: Implement filesystem delivery** with injected filesystem functions and directory mode 0700.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-transport-local-inbox test`.
- [ ] **Step 5: Commit** with `git add transports/local-inbox && git commit -m "feat(transports): add durable local inbox"`.

### Task 20: Implement MCP pointer notification delivery

**Files:**
- Create: `transports/mcp/package.json`
- Create: `transports/mcp/src/index.ts`
- Create: `transports/mcp/src/json-rpc.ts`
- Create: `transports/mcp/test/json-rpc.test.ts`
- Create: `transports/mcp/test/replay.test.ts`
- Create: `transports/mcp/test/timeout.test.ts`

**Interfaces:** Produces `createMcpTransport(config: McpTransportConfig, client: JsonRpcClient): NotificationTransport`.

- [ ] **Step 1: Write failing tests** for JSON-RPC 2.0 request shape, pointer-only parameters, correlation and idempotency IDs, cancellation, duplicate acknowledgement, typed policy errors, and transient timeout.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-transport-mcp test`.
- [ ] **Step 3: Implement MCP delivery** against an injected JSON-RPC client; do not embed an MCP server implementation in this package.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-transport-mcp test`.
- [ ] **Step 5: Commit** with `git add transports/mcp && git commit -m "feat(transports): add MCP pointer delivery"`.

### Task 21: Implement signed webhook notification delivery

**Files:**
- Create: `transports/webhook/package.json`
- Create: `transports/webhook/src/index.ts`
- Create: `transports/webhook/src/signature.ts`
- Create: `transports/webhook/src/retry.ts`
- Create: `transports/webhook/test/signature.test.ts`
- Create: `transports/webhook/test/retry.test.ts`
- Create: `transports/webhook/test/dead-letter.test.ts`

**Interfaces:** Produces `createWebhookTransport(config: WebhookConfig, secrets: SecretResolver, fetcher: typeof fetch): NotificationTransport`.

- [ ] **Step 1: Write failing tests** for HMAC over timestamp plus exact body, bounded timestamp skew, secret redaction, 2xx delivery, retryable network/408/429/5xx outcomes, terminal policy 4xx outcomes, and dead-letter metadata.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-transport-webhook test`.
- [ ] **Step 3: Implement signing and typed retry classification**. The payload is the canonical pointer-event JSON only.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-transport-webhook test`.
- [ ] **Step 5: Commit** with `git add transports/webhook && git commit -m "feat(transports): add signed webhook delivery"`.

### Task 22: Implement the experimental tmux pointer transport

**Files:**
- Create: `transports/tmux-experimental/package.json`
- Create: `transports/tmux-experimental/src/index.ts`
- Create: `transports/tmux-experimental/src/driver.ts`
- Create: `transports/tmux-experimental/src/deliver.ts`
- Create: `transports/tmux-experimental/test/foreign-input.test.ts`
- Create: `transports/tmux-experimental/test/staging-race.test.ts`
- Create: `transports/tmux-experimental/test/pointer-limit.test.ts`

**Interfaces:** Produces `createTmuxPointerTransport(config: TmuxPointerConfig, driver: TmuxDriver): NotificationTransport`; configuration requires `experimentalAcknowledged: true`.

- [ ] **Step 1: Write failing tests** for non-empty foreign input rejection, bounded pointer length, pre-send capture, staged-text equality before Enter, changed-pane race rejection, dropped-Enter uncertainty, and prohibition of task descriptions.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-transport-tmux test`.
- [ ] **Step 3: Implement the cautious pointer transport**. A race or uncertain submit returns `delivery_unknown` and leaves durable polling as fallback.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-transport-tmux test`.
- [ ] **Step 5: Commit** with `git add transports/tmux-experimental && git commit -m "feat(transports): add experimental tmux pointers"`.

### Task 23: Implement the bounded process provisioner

**Files:**
- Create: `provisioners/process/package.json`
- Create: `provisioners/process/src/registry.ts`
- Create: `provisioners/process/src/launch.ts`
- Create: `provisioners/process/src/bootstrap.ts`
- Create: `provisioners/process/src/cleanup.ts`
- Create: `provisioners/process/test/argv-injection.test.ts`
- Create: `provisioners/process/test/environment.test.ts`
- Create: `provisioners/process/test/bootstrap-leak.test.ts`
- Create: `provisioners/process/test/orphan.test.ts`

**Interfaces:** Implements `WorkerProvisioner`; `RuntimeLaunchRegistry.resolve(templateId)` returns an immutable executable identity and typed argument renderer.

- [ ] **Step 1: Write failing tests** for unknown template rejection, task-supplied argv/env/path/model injection, validated work roots, inherited-FD bootstrap, process-list/log leakage, idempotent launch IDs, process-group cleanup, orphan adoption, and fence rejection.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-provisioner-process test`.
- [ ] **Step 3: Implement launch and cleanup** using injected spawn and filesystem drivers. Environment begins empty and receives only template allowlisted keys.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-provisioner-process test`.
- [ ] **Step 5: Commit** with `git add provisioners/process && git commit -m "feat(provisioners): add bounded process launch"`.

### Task 24: Implement isolated tmux worker provisioning

**Files:**
- Create: `provisioners/tmux/package.json`
- Create: `provisioners/tmux/src/index.ts`
- Create: `provisioners/tmux/src/ownership.ts`
- Create: `provisioners/tmux/src/cleanup.ts`
- Create: `provisioners/tmux/test/isolated-window.test.ts`
- Create: `provisioners/tmux/test/existing-pane-rejection.test.ts`
- Create: `provisioners/tmux/test/bootstrap-channel.test.ts`
- Create: `provisioners/tmux/test/teardown.test.ts`

**Interfaces:** Implements `WorkerProvisioner` over an injected `TmuxProvisionerDriver`; it creates a unique owned window and never calls the experimental notification transport.

- [ ] **Step 1: Write failing tests** for unique window names, existing human pane rejection, bootstrap via protected file/socket, ownership marker, launch-generation adoption, fence checks, and clean teardown.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-provisioner-tmux test`.
- [ ] **Step 3: Implement isolated provisioning** using fixed driver operations `createWindow`, `inspectWindow`, and `closeOwnedWindow`; task content never reaches tmux arguments.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-provisioner-tmux test`.
- [ ] **Step 5: Commit** with `git add provisioners/tmux && git commit -m "feat(provisioners): add isolated tmux workers"`.

### Task 25: Implement scheduler profiles and idempotent ticks

**Files:**
- Create: `packages/scheduler/package.json`
- Create: `packages/scheduler/src/profiles.ts`
- Create: `packages/scheduler/src/tick.ts`
- Create: `packages/scheduler/src/misfire.ts`
- Create: `packages/scheduler/src/index.ts`
- Create: `packages/scheduler/test/manual.test.ts`
- Create: `packages/scheduler/test/scheduled.test.ts`
- Create: `packages/scheduler/test/autonomous.test.ts`
- Create: `packages/scheduler/test/misfire.test.ts`
- Create: `packages/scheduler/test/idempotency.test.ts`
- Create: `packages/scheduler/test/supervisor-succession.test.ts`

**Interfaces:**

```ts
export type SchedulerProfile = "manual" | "scheduled" | "autonomous";

export function runSchedulerTick(
  context: SchedulerContext,
  signal?: AbortSignal,
): Promise<SchedulerReport>;

export function validateGuarantees(
  requested: GuaranteeSet,
  profile: SchedulerProfile,
): GuaranteeValidation;
```

- [ ] **Step 1: Write failing tests** for each profile guarantee, due and not-before tasks, overdue events, expired offers/claims/supervisor leases, notification retry, capacity expiry, `skip | run_once | bounded_catch_up` misfires, replay-safe idempotency keys, and higher-fence succession.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-scheduler test`.
- [ ] **Step 3: Implement one bounded deterministic tick** using injected clock/store/transports. A due task creates an event but never bypasses assignment, compatibility, capacity, review, or approval gates.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-scheduler test`.
- [ ] **Step 5: Commit** with `git add packages/scheduler && git commit -m "feat(scheduler): add bounded coordination ticks"`.

### Task 26: Implement the Hexmem coordination-store adapter

**Files:**
- Create: `packages/store-hexmem/package.json`
- Create: `packages/store-hexmem/src/client.ts`
- Create: `packages/store-hexmem/src/store.ts`
- Create: `packages/store-hexmem/src/errors.ts`
- Create: `packages/store-hexmem/src/capabilities.ts`
- Create: `packages/store-hexmem/src/index.ts`
- Create: `packages/store-hexmem/test/support/fake-server.ts`
- Create: `packages/store-hexmem/test/capability.test.ts`
- Create: `packages/store-hexmem/test/auth.test.ts`
- Create: `packages/store-hexmem/test/cas.test.ts`
- Create: `packages/store-hexmem/test/outbox-replay.test.ts`
- Create: `packages/store-hexmem/test/legacy-rejection.test.ts`
- Create: `packages/store-hexmem/test/routes-and-reports.test.ts`

**Interfaces:** Implements every `CoordinationStore` method. `HexmemApiClient.request<T>(method, path, body, signal): Promise<T>` receives a scoped credential through an injected authentication provider.

- [ ] **Step 1: Write failing adapter tests** against a synthetic HTTP server for capability discovery, authenticated actor derivation, compare-and-swap versions, typed terminal errors, event cursor replay, acknowledgement, shared capacity reservations, collaboration routes, project reports, and rejection of legacy mutation paths for structured projects.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-store-hexmem test`.
- [ ] **Step 3: Implement exact API translation** without emulating absent server guarantees. Capability level is `full` only when identity, transactions, fencing, evidence-transition-outbox atomicity, cursors, and crash recovery are all advertised.
- [ ] **Step 4: Verify GREEN and store conformance** with `corepack pnpm --filter @santyr/super-agent-store-hexmem test && corepack pnpm conformance store --adapter packages/store-hexmem`.
- [ ] **Step 5: Commit** with `git add packages/store-hexmem && git commit -m "feat(store): add Hexmem coordination adapter"`.

### Task 27: Implement safe installation, backup, uninstall, upgrade, and rollback

**Files:**
- Create: `packages/installer/package.json`
- Create: `packages/installer/src/detect.ts`
- Create: `packages/installer/src/plan.ts`
- Create: `packages/installer/src/apply.ts`
- Create: `packages/installer/src/backup.ts`
- Create: `packages/installer/src/upgrade.ts`
- Create: `packages/installer/src/rollback.ts`
- Create: `packages/installer/src/index.ts`
- Create: `packages/installer/test/dry-run.test.ts`
- Create: `packages/installer/test/idempotence.test.ts`
- Create: `packages/installer/test/temporary-home.test.ts`
- Create: `packages/installer/test/interrupted-install.test.ts`
- Create: `packages/installer/test/symlink-attack.test.ts`
- Create: `packages/installer/test/protocol-upgrade.test.ts`

**Interfaces:**

```ts
export function planInstallation(request: InstallRequest, environment: InstallEnvironment): Promise<InstallPlan>;
export function applyInstallation(plan: InstallPlan, environment: InstallEnvironment): Promise<InstallReceipt>;
export function planProtocolUpgrade(request: UpgradeRequest, store: CoordinationStore): Promise<UpgradePlan>;
export function rollbackInstallation(snapshotId: string, environment: InstallEnvironment): Promise<RollbackReceipt>;
```

- [ ] **Step 1: Write failing tests** in a temporary home for dry-run diff, backup-before-write, mode 0600 secret config, generated pointers, second-run no-op, tested uninstall, interrupted-write rollback, symlink/TOCTOU rejection, claim freeze, worker digest acknowledgements, prior-epoch task retention, and rollback order.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-installer test`.
- [ ] **Step 3: Implement journaled filesystem mutations and upgrade orchestration**. Upgrade order is freeze, acknowledge/drain, backup, store capability check, adapters/supervisor, conformance, exact-digest convergence, resume.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-installer test`.
- [ ] **Step 5: Commit** with `git add packages/installer && git commit -m "feat(installer): add reversible runtime installation"`.

### Task 28: Implement the CLI, doctor, and linter

**Files:**
- Create: `packages/cli/package.json`
- Create: `packages/cli/src/main.ts`
- Create: `packages/cli/src/context.ts`
- Create: `packages/cli/src/output.ts`
- Create: `packages/cli/src/commands/init.ts`
- Create: `packages/cli/src/commands/install.ts`
- Create: `packages/cli/src/commands/upgrade.ts`
- Create: `packages/cli/src/commands/rollback.ts`
- Create: `packages/cli/src/commands/protocol.ts`
- Create: `packages/cli/src/commands/doctor.ts`
- Create: `packages/cli/src/commands/lint.ts`
- Create: `packages/cli/src/commands/conformance.ts`
- Create: `packages/cli/src/commands/scheduler.ts`
- Create: `packages/cli/src/commands/worker.ts`
- Create: `packages/cli/src/commands/task.ts`
- Create: `packages/cli/test/commands.test.ts`
- Create: `packages/cli/test/exit-codes.test.ts`
- Create: `packages/cli/test/doctor.test.ts`
- Create: `packages/cli/test/contract-lint.test.ts`
- Create: `packages/cli/test/json-output.test.ts`
- Create: `packages/cli/test/signal.test.ts`

**Interfaces and commands:**

```text
super-agent init --profile <manual|scheduled|autonomous> --store hexmem
super-agent install --runtime <claude-code|codex|generic|openai-compatible|local> --scope user --dry-run
super-agent uninstall --runtime <runtime> --restore <snapshot>
super-agent upgrade plan --to <manifest-file>
super-agent upgrade apply --plan <plan-id>
super-agent rollback --snapshot <snapshot-id>
super-agent protocol status --json
super-agent protocol acknowledge --digest <sha256-digest>
super-agent doctor --json
super-agent lint contract <file>
super-agent lint public-safety <path>
super-agent conformance adapter <package>
super-agent conformance store --adapter <package>
super-agent conformance transport <package>
super-agent scheduler tick
super-agent scheduler serve
super-agent worker register --descriptor <file>
super-agent worker usage --json
super-agent worker poll --once
super-agent task offer <contract-file>
super-agent task accept <offer-id>
super-agent task decline <offer-id> --reason <reason-code>
super-agent task claim <task-id>
super-agent task complete <task-id> --evidence <file>
```

Exit codes are exactly: `0` success, `2` invalid input/configuration, `3` compatibility failure, `4` authorization/policy denial, `5` transient transport/store failure, `6` conformance failure, `7` public-safety failure.

- [ ] **Step 1: Write failing CLI tests** for every command route, machine-readable output, exit codes, abort propagation, identity uniqueness, protocol range/digest checks, adapter checksums, store capabilities, supervisor lease, transport probe, scheduler freshness, usage freshness, provisioner boundaries, permissions, risk/reviewer lint, gate DAGs, action scopes, and profile guarantees.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-cli test`.
- [ ] **Step 3: Implement command handlers as thin dependency-injected orchestration**. No handler contains lifecycle policy already owned by core/store packages.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-cli test && corepack pnpm --filter @santyr/super-agent-cli typecheck`.
- [ ] **Step 5: Commit** with `git add packages/cli && git commit -m "feat(cli): add coordination commands and diagnostics"`.

### Task 29: Add synthetic end-to-end examples and recovery scenarios

**Files:**
- Create: `examples/tier2-docs/project.json`
- Create: `examples/tier1-code-review/project.json`
- Create: `examples/operator-approved-release/project.json`
- Create: `examples/human-reporting/project.json`
- Create: `examples/notification-recovery/project.json`
- Create: `examples/supervisor-succession/project.json`
- Create: `examples/negotiation/project.json`
- Create: `examples/protocol-upgrade/project.json`
- Create: `tests/e2e/tier2-docs.test.ts`
- Create: `tests/e2e/tier1-review.test.ts`
- Create: `tests/e2e/operator-approval.test.ts`
- Create: `tests/e2e/human-reporting.test.ts`
- Create: `tests/e2e/notification-recovery.test.ts`
- Create: `tests/e2e/supervisor-succession.test.ts`
- Create: `tests/e2e/negotiation.test.ts`
- Create: `tests/e2e/protocol-upgrade.test.ts`
- Create: `tests/e2e/artifact-correction.test.ts`

**Interfaces:** Scenarios use the real core, scheduler, adapter SDK, local inbox, and deterministic fake store; only external runtime and memory services are replaced.

- [ ] **Step 1: Write failing scenarios** proving lower-tier completion, independent Tier 1 review, challenge-bound operator approval, event-driven and periodic human status reporting with receipt/escalation state, outbox failure recovered by polling, fenced succession, honest revision acceptance, exact-digest claim freeze with prior-epoch completion, and invalidation of review after artifact correction.
- [ ] **Step 2: Verify RED** with `corepack pnpm vitest run tests/e2e --maxWorkers=1`.
- [ ] **Step 3: Add only the synthetic example contracts and orchestration needed to make each scenario pass**. Use fictional identities, temporary directories, fake repositories, and reserved addresses.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm vitest run tests/e2e --maxWorkers=1`.
- [ ] **Step 5: Commit** with `git add examples tests/e2e && git commit -m "test: add synthetic coordination scenarios"`.

### Task 30: Implement complete-history public-safety scanning

**Files:**
- Create: `packages/public-safety/package.json`
- Create: `packages/public-safety/src/patterns.ts`
- Create: `packages/public-safety/src/semantic.ts`
- Create: `packages/public-safety/src/git-history.ts`
- Create: `packages/public-safety/src/archive.ts`
- Create: `packages/public-safety/src/report.ts`
- Create: `packages/public-safety/src/index.ts`
- Create: `.public-safety.yml`
- Create: `scripts/scan-public-history.ts`
- Create: `packages/public-safety/test/working-tree.test.ts`
- Create: `packages/public-safety/test/git-history.test.ts`
- Create: `packages/public-safety/test/commit-metadata.test.ts`
- Create: `packages/public-safety/test/archive.test.ts`
- Create: `packages/public-safety/test/package.test.ts`
- Create: `packages/public-safety/test/sbom.test.ts`
- Create: `packages/public-safety/test/allowlist-expiry.test.ts`

**Interfaces:**

```ts
export function scanPublicSurface(
  request: PublicSafetyScanRequest,
  dependencies: PublicSafetyDependencies,
): Promise<PublicSafetyReport>;
```

- [ ] **Step 1: Write failing tests** with synthetic forbidden personal paths, identities, host aliases, internal addresses, live-looking IDs, secrets, operational commands, commit metadata, unreachable-tip blobs, annotated tags, tarballs, package tarballs, and SBOM fields. Test allowlists require category, exact digest, reason, reviewer, and expiry.
- [ ] **Step 2: Verify RED** with `corepack pnpm --filter @santyr/super-agent-public-safety test`.
- [ ] **Step 3: Implement byte and semantic scanning** over working tree, `git rev-list --objects --all`, all public refs, commit/tag metadata, generated archives, packages, and SBOMs. Reports contain category and object digest but redact matched secret values.
- [ ] **Step 4: Verify GREEN** with `corepack pnpm --filter @santyr/super-agent-public-safety test && corepack pnpm public-safety`.
- [ ] **Step 5: Commit** with `git add packages/public-safety .public-safety.yml scripts/scan-public-history.ts && git commit -m "feat(security): scan every public release surface"`.

### Task 31: Add CI, security policy, packaging, and signed release gates

**Files:**
- Create: `LICENSE`
- Create: `SECURITY.md`
- Create: `CONTRIBUTING.md`
- Create: `CODE_OF_CONDUCT.md`
- Create: `SUPPORT.md`
- Create: `CHANGELOG.md`
- Create: `.changeset/config.json`
- Create: `.github/dependabot.yml`
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/security.yml`
- Create: `.github/workflows/public-safety.yml`
- Create: `.github/workflows/release.yml`
- Create: `tests/repository/workflow-security.test.ts`
- Create: `tests/repository/release-artifacts.test.ts`

**Interfaces:** Release produces package tarballs, SHA-256 checksum manifest, CycloneDX SBOM, provenance attestation, compatibility matrix, and migration guide. Code and documentation use Apache-2.0.

- [ ] **Step 1: Write failing repository tests** requiring SHA-pinned actions, minimal job permissions, frozen lockfile, dependency review, secret scanning, CodeQL, package inspection, complete-history scanning, SBOM generation, signed provenance, and refusal to publish from a dirty or unprotected revision.
- [ ] **Step 2: Verify RED** with `corepack pnpm vitest run tests/repository/workflow-security.test.ts tests/repository/release-artifacts.test.ts`.
- [ ] **Step 3: Add policies and workflows**. The release workflow first verifies contracts can pack with zero runtime dependencies, then requires Hexmem compatibility evidence before starter-kit prerelease publication.
- [ ] **Step 4: Run the full local release gate**

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm conformance
corepack pnpm public-safety
corepack pnpm pack:check
```

Expected: every command exits 0 with no warnings, uncommitted generated outputs, private findings, or skipped required conformance assertions.

- [ ] **Step 5: Commit**

```bash
git add LICENSE SECURITY.md CONTRIBUTING.md CODE_OF_CONDUCT.md SUPPORT.md CHANGELOG.md .changeset .github tests/repository
git commit -m "ci: enforce secure public releases"
```

---

## Cross-Repository Release Checkpoint

Do not begin Task 26 against an unreleased contract guess. After Task 4:

1. Pack and inspect `@santyr/super-agent-contracts@0.1.0-rc.1`.
2. Independently review schemas, generated types, validators, package contents, and schema digests.
3. Publish the signed contracts prerelease.
4. Implement Hexmem coordination capabilities against that exact digest in the Hexmem repository.
5. Run Hexmem authorization, lifecycle, atomic-claim, outbox, fencing, crash, concurrency, legacy-bypass, and migration suites.
6. Release a backward-compatible Hexmem version advertising the required capability range.
7. Pin this repository's Hexmem adapter and protocol manifest to the released API range.
8. Resume Tasks 26-31 only after cross-repository conformance is green.

## Final Self-Review

Before opening a pull request or publishing:

- [ ] Map every approved design goal to at least one task and named test file.
- [ ] Confirm every named function and property is spelled consistently with the contract schemas.
- [ ] Run `rg -n 'T[B]D|T[O]DO|implement[[:space:]]+later|similar[[:space:]]+to|appropriate[[:space:]]+error[[:space:]]+handling'`; require no matches.
- [ ] Confirm every production behavior was preceded by a failing test and its expected failure was observed.
- [ ] Confirm the canonical skill has no-guidance RED evidence, five-or-more fresh-context samples per wording variant, skill-present GREEN evidence, manual review of flagged matches, and refactor retesting.
- [ ] Confirm no runtime adapter contains copied policy text.
- [ ] Confirm all active upgrade-test tasks retain their pinned protocol digest.
- [ ] Confirm owners cannot pass verifier criteria and old-generation approvals cannot complete changed artifacts.
- [ ] Confirm every transport failure is recoverable through durable polling.
- [ ] Confirm every provisioner rejects task-controlled process fields and bootstrap secrets are absent from process listings, logs, terminal scrollback, and crash artifacts.
- [ ] Confirm all examples and Git history pass complete public-safety scanning.
- [ ] Confirm contracts publish first, Hexmem compatibility releases second, and the full starter kit publishes last.

Plan execution should use an isolated worktree. Implement Tasks 1-31 in order, pausing at the cross-repository checkpoint and after each independently reviewable task.
