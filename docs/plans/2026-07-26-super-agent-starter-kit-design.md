# Super-Agent Starter Kit Design

Status: Approved architecture, pending written-spec review and security prerequisites
Date: 2026-07-26
Target repositories: `santyr/super-agent`, `santyr/hexmem`

## 1. Decision

Build a public, runtime-agnostic multi-agent coordination starter kit split across two repositories:

- `santyr/super-agent` owns the canonical protocol, the source and independently releasable package for task-contract schemas, CLI, runtime adapters, notification transports, installer, scheduler, conformance tools, examples, and documentation.
- `santyr/hexmem` owns enforceable durable coordination primitives: authenticated actor identity, structured task assignments, lifecycle gates, atomic claims, evidence, notification outbox records, supervisor leases, and backward-compatible migrations.

The split keeps behavioral policy portable while allowing Hexmem to enforce the invariants that cannot safely remain prose conventions. The current free-form task-context convention remains readable through a legacy importer but is not the public coordination API.

## 2. Goals

The first release must:

1. Support teams of autonomous or interactive agents across multiple runtimes.
2. Give every agent a stable, authenticated identity and explicit capabilities.
3. Prevent an implementer from approving its own independent-review criterion.
4. Make task assignment and idle-task pickup atomic and race-safe.
5. Keep task content and evidence durable; transports carry only task pointers.
6. Require evidence before lifecycle transitions and enforce ordered verification gates.
7. Make completion and review-ready notifications durable, acknowledged, retryable, and recoverable by polling.
8. Support supervisor failure, lease expiry, and controlled succession without concurrent dispatch authority.
9. Keep all workers on compatible protocol, schema, API, and adapter versions.
10. Let the supervisor obtain normalized worker-usage and remaining-capacity snapshots and use them when planning and assigning work.
11. Support dynamically added hosted and locally run agent workers through a provider-neutral adapter contract.
12. Let a leased supervisor safely provision additional workers and select policy-compatible models when capacity or specialization requires them.
13. Assign task- and phase-scoped roles such as planner, coder, adversarial challenger, auditor, and verifier according to the overall goal.
14. Let supervisors establish safe, task-scoped communication routes among workers when collaboration advances the assigned goals.
15. Support auditable task-offer negotiation when a worker cannot accept the initial contract.
16. Install safely into Claude Code, Codex, and generic environments without duplicating behavioral authority.
17. Ship only synthetic examples and pass automated public-safety checks.
18. Remain usable without terminal multiplexers or a continuously running daemon.
19. Treat the supervisor as the accountable project manager and coordinator reporting to the human operator.

## 3. Non-goals

The first release will not:

- Claim that one model or runtime is universally best outside explicit project policy and measured task requirements.
- Provide unrestricted remote code execution.
- Treat terminal keystroke injection as a reliable message queue.
- Store credentials, API tokens, private keys, or raw secrets in task or evidence records.
- Automatically broaden a task's action scope or production authority.
- Treat usage estimates as authorization, a billing ledger, or a reason to abandon accepted work without a safe handoff.
- Disguise task intent, shop a refusal across workers, or restate work merely to bypass a safety, legal, permission, or runtime-policy refusal.
- Rewrite active task rules during an upgrade.
- Replace a project's issue tracker, CI system, or source-control hosting service.

## 4. Alternatives considered

### 4.1 Put everything in Hexmem

This simplifies installation but couples behavioral policy and runtime adapters to one memory implementation. It makes non-Hexmem adapters harder and expands Hexmem's trust surface. Rejected.

### 4.2 Build only a starter-kit shim over today's Hexmem API

This is faster, but owner/verifier separation, ordered gates, atomic claims, and reliable notification delivery remain advisory. Rejected because the starter kit would document guarantees it cannot enforce.

### 4.3 Two repositories with explicit compatibility contracts

Selected. Hexmem enforces durable invariants; Super-Agent supplies portable policy and adapters. A version manifest and conformance suite prevent the split from drifting.

## 5. Architecture

```text
Human operator
  <-> goals, approvals, decisions, and project reports
Supervisor project manager
  -> fenced scheduling, role assignment, and task offers
  -> policy-bound model selection and worker provisioning
  -> durable collaboration routes and event subscriptions

Agent runtime
  -> thin runtime adapter
  -> canonical Super-Agent protocol and CLI
  -> task/evidence/notification API
  -> Hexmem coordination store
  -> durable outbox
  -> local inbox, MCP, or webhook transport

Supervisor scheduler/store
  -> lease and compatibility check
  -> atomic task assignment or claim
  -> durable event cursor
  -> worker/verifier notification
```

`protocol/SKILL.md` is the sole behavioral authority. Runtime adapters contain discovery and installation instructions only. If a runtime requires copied instructions, the installer generates them from the canonical source and records a checksum. CI fails when generated copies drift.

The task-contract schema package is dependency-light and released before any Hexmem implementation that enforces it. Schemas generate validators and types in one direction—from the signed schema source into Hexmem and Super-Agent clients. Generated artifacts record the source digest and cannot become an independent authority.

## 6. Repository boundaries

### 6.1 `santyr/super-agent`

Proposed layout:

```text
protocol/
  SKILL.md
  manifest.json
  schemas/
core/
  cli/
  contracts/
  lifecycle/
  evidence/
  capacity/
  adapter-sdk/
  model-policy/
adapters/
  claude-code/
  codex/
  openai-compatible/
  local/
  generic/
provisioners/
  tmux/
  process/
memory/
  hexmem/
transports/
  local-inbox/
  mcp/
  webhook/
  github/ # future pointer adapter; manual workflow available
scheduler/
installer/
examples/
tests/
docs/
```

The CLI provides `init`, `install`, `upgrade`, `rollback`, `doctor`, `lint`, `conformance`, and scheduler commands. The core consumes an abstract coordination-store interface; the Hexmem adapter is the reference implementation.

Store adapters declare a conformance level:

- `full`: authenticated actors, transactional compare-and-swap, fencing, evidence/state/outbox atomicity, durable cursors, and crash recovery; required for Tier 1.
- `coordinated`: durable tasks and authenticated mutations but one or more weaker transactional guarantees; cannot claim Tier 1 and must display degraded guarantees.
- `read_only`: planning and reporting only; cannot claim or mutate tasks.

Conformance tests verify the advertised level. A store cannot silently emulate a missing primitive with best-effort behavior.

### 6.2 `santyr/hexmem`

Hexmem adds versioned coordination capabilities without making the memory engine depend on Super-Agent. Capabilities are discoverable through an API endpoint so older clients can fail safely.

Required capability groups:

- actor identity and authorization;
- projects and protocol requirements;
- structured assignments and task contracts;
- lifecycle transitions and criterion dependencies;
- atomic claims;
- evidence records;
- transactional notification outbox;
- agent presence and supervisor leases;
- normalized worker-capacity snapshots;
- audited worker launch records and model-selection decisions;
- scoped role assignments, human decision requests, project reports, and worker-to-worker communication routes;
- event cursors, acknowledgement, retry, and dead-letter state.

## 7. Identity and authorization

Each agent has a stable `agent_id`, display label, runtime instance, model family, capability set, and enabled/disabled state. Every agent belongs to a stable `principal_id` and credential lineage. Authentication material is stored or referenced outside public configuration; only a cryptographic hash or external credential reference is retained by Hexmem.

The server derives the actor from the authenticated request. A caller cannot assert an arbitrary actor identifier in a task mutation.

Projects define an independence conflict domain over principal, credential lineage, runtime ownership, model family, organization, or other provenance. Required independent roles must not share a conflicting domain. Registering two display identities with one underlying credential or principal does not create independence, and bootstrap credentials cannot mint new independent principals.

Authorization rules include:

- only the assigned owner may submit owner evidence or transition owned work;
- an owner cannot pass a criterion requiring independent review;
- a verifier cannot replace owner evidence;
- only a leased supervisor or authorized operator may assign, reassign, cancel, or alter task scope;
- operator approvals are separate evidence signed by an operator identity;
- disabled or incompatible agents cannot claim new work.

Deployments may use local tokens, mutually authenticated transport, or an external identity provider. The reference local setup uses scoped bearer tokens stored in user-only configuration files, never in repositories or task content.

## 8. Structured task contract

The public task contract is versioned and includes:

- task and project identifiers;
- protocol and schema version pinned at claim time;
- owner, verifier, supervisor, and risk tier;
- repository or workspace identity and base revision;
- objective and acceptance criteria;
- allowed actions, prohibited actions, approval requirements, and resource scope;
- dependencies, due time, not-before time, and retry policy;
- ordered criteria with actor-role requirements and dependency edges;
- effort estimate, capacity class, checkpoint policy, and resumability metadata;
- model requirements, allowed model classes, and cost/concurrency constraints;
- phase-specific role assignments and separation-of-duties constraints;
- permitted peer communication routes, purposes, and expiry;
- acceptable refusal categories, negotiation limits, and required escalation paths;
- human reporting cadence and decision-escalation policy;
- notification policy;
- evidence requirements;
- lifecycle timestamps and correction count.

Free-form context remains available for human-readable notes but cannot override structured security fields.

## 9. Risk tiers and verification gates

The reference policy defines:

- Tier 3: low-risk, reversible work; owner verification may be sufficient.
- Tier 2: normal project work; automated checks plus an explicit completion record.
- Tier 1: sensitive, production-affecting, destructive, security-related, or broad-blast-radius work; independent verifier required and operator approval where the contract says so.

Criterion records declare a role requirement such as `owner`, `verifier`, `operator`, or `automation`, plus dependencies. Hexmem rejects out-of-order or wrong-actor verification. A task cannot reach `completed` until every required criterion passes.

### 9.1 Goal-oriented roles and team topology

Agent capabilities describe what a worker can do; role assignments describe what it is authorized and expected to do for a specific task or phase. The supervisor derives a team topology from the goal, risk tier, dependencies, required expertise, independence rules, and available capacity.

The reference role catalog includes:

- `planner`: decomposes goals, defines contracts, dependencies, and checkpoints;
- `researcher`: gathers bounded evidence without implementation authority unless separately assigned;
- `implementer` or `coder`: produces scoped changes and owner evidence;
- `adversarial_challenger`: searches for unsafe assumptions, bypasses, failure modes, and counterexamples;
- `auditor`: performs broad evidence-backed assessment and reports findings;
- `verifier`: independently evaluates named acceptance criteria and cannot alter implementation evidence;
- `release_steward`: checks integration, provenance, release gates, and rollback readiness;
- `operator_liaison`: obtains and records required human decisions without impersonating the operator.

Projects may define additional versioned roles. Each role specifies required capabilities, allowed actions, prohibited conflicts, evidence duties, communication routes, and completion conditions. One agent may hold multiple compatible roles, but independent review, adversarial validation, and operator approval remain distinct whenever the task contract requires separation.

For high-risk work, the reference policy prefers diversity between implementer and adversarial/verifier roles, including a different agent identity and, when practical, a different model family or evidence path. Model diversity is a risk-control signal, not proof of independence by itself.

Role assignment and changes are fenced supervisor operations recorded in task events. Reassignment requires a durable checkpoint and explicit handoff so context, evidence, and unfinished responsibility are not lost.

## 10. Lifecycle

The lifecycle is:

```text
pending -> offered -> accepted -> claimed -> in_progress -> ready_for_review
offered -> declined -> revised -> offered
pending -> claimed -> in_progress
in_progress -> blocked
blocked -> in_progress
claimed/in_progress -> handoff_pending -> claimed
claimed/in_progress -> failed/cancelled/superseded

ready_for_review -> changes_requested -> in_progress
ready_for_review -> approved -> completed

pending/claimed/in_progress/blocked -> cancelled
```

Simple lower-tier tasks may transition from `in_progress` to `completed` when their contract contains no independent review gate. Tier 1 requires `ready_for_review`, verifier approval, and any operator gate before completion.

An atomic self-claim implies acceptance. A supervisor-directed assignment begins with an offer and becomes an active claim only after the worker accepts the pinned contract version.

Task status and assignment lease are separate. Claims carry renewable leases and fencing generations. Lease expiry makes work reclaimable only after preserving any acknowledged checkpoint; a successor may resume, quarantine, supersede, or request a handoff according to task policy. Abandonment and terminal failure are explicit, auditable outcomes rather than silent reassignment.

Every transition is a compare-and-swap operation over the expected state and contract version. Invalid transitions return a typed terminal error rather than inviting an endless retry.

## 11. Atomic claim and assignment

`task_claim` performs one transaction that checks:

- task is claimable and dependencies are satisfied;
- actor is enabled, idle, and capability-compatible;
- project and task protocol ranges overlap the actor's loaded versions;
- risk-tier and reviewer constraints can be satisfied;
- expected task version still matches.

Only one competing claimant succeeds. Losing claimants receive an `already_claimed` terminal result with the winning assignment pointer. A supervisor offer uses the same concurrency controls to reserve the task for a bounded acceptance window but does not grant execution authority until acceptance.

### 11.1 Task offer, refusal, and negotiation

A worker may decline an offered task with a typed reason, evidence, and optional conditions under which it could accept. Standard reason classes include ambiguous contract, missing context, missing authority or approval, capability mismatch, insufficient fresh capacity, conflicting role, unavailable dependency, unsafe method, policy restriction, and unsupported environment.

The supervisor may negotiate by:

- clarifying the objective, scope, evidence, or acceptance criteria;
- providing missing context, credentials through an approved secret channel, or a recorded human approval;
- narrowing or decomposing the work into safe resumable contracts;
- changing the method, tool, environment, model, role, deadline, or dependency ordering within project policy;
- proposing a safe alternative that still advances the human's goal;
- asking the human for a material decision or additional authority;
- releasing the reservation and assigning a genuinely suitable worker.

Every restatement creates a new contract version linked to the original offer and records a semantic summary of what changed. The worker explicitly accepts that version; neither silence nor transport delivery counts as acceptance.

Negotiation must not hide the original intent, omit material consequences, weaken mandatory gates, misrepresent human approval, or rephrase prohibited work solely to obtain a different answer. A safety, legal, permission, or runtime-policy refusal remains binding until the underlying condition is legitimately changed. Repeated equivalent refusals trigger human escalation or a safe terminal outcome rather than agent shopping.

Required negotiation events include `task.offered`, `task.declined`, `task.revised`, `task.accepted`, `task.offer_expired`, and `task.negotiation_escalated`.

## 12. Evidence envelope

Evidence is structured and append-only. An evidence record contains:

- task, criterion, actor, and timestamp;
- source revision and resulting commit or artifact identifier;
- immutable attempt ID, artifact generation, contract version, and criterion revision;
- commands or automated check identifiers and exit status;
- changed-file manifest or artifact digest;
- review decision and concise notes;
- production readback when required;
- optional external links with integrity metadata.

Secrets and raw environment dumps are prohibited. Large artifacts remain in their native store and are referenced by digest. Evidence updates never replace prior review history.

Any implementation-changing correction, source-revision change, artifact change, reassignment, or contract revision creates a new attempt or artifact generation. Dependent approvals from an older generation become inapplicable by rule but remain in history. Criterion dependencies form a validated acyclic graph, and a completion decision may combine evidence only from the same compatible task attempt and artifact generation.

## 13. Notifications and proactive completion reporting

The [GitHub manual workflow](../integrations/github.md) supplies a shared cross-host rendezvous today. It does not implement the transactional outbox, authenticated actor registry or store semantics specified below. Tmux notification transport is deprecated; its terminal/provisioning role is unchanged.

A worker finishing implementation performs one transaction that:

1. appends required evidence;
2. transitions the task to `ready_for_review` or `completed`;
3. creates an outbox event addressed to the supervisor and, when applicable, verifier.

The event contains only a task pointer, event type, contract version, and idempotency key. Delivery adapters send a short nudge; they do not carry authoritative task content.

Outbox events have delivery attempts, next-attempt time, bounded exponential backoff, and dead-letter reporting. State distinguishes transport `delivered`, consumer `received`, and successfully `processed`. Consumers use durable cursors and idempotency keys; processing acknowledgement and the corresponding state mutation share a transaction or are replay-safe. If every active transport fails, supervisor and verifier polling still discovers the transition.

Supervisor events target a project role subscription, not one permanent agent ID. The current fenced supervisor resolves the subscription, including events created before succession. Every event carries event ID, task and contract version, attempt and artifact generation, recipient role, project epoch, and supervisor fence where applicable. Exhausted dead letters escalate through the human-reporting channel.

Required event types include:

- `task.assigned`;
- `task.ready_for_review`;
- `task.changes_requested`;
- `task.completed`;
- `task.blocked`;
- `task.overdue`;
- `agent.incompatible`;
- `supervisor.lease_stale`;
- `protocol.upgrade_available`;
- `project.status_reported`;
- `operator.decision_requested`;
- `operator.decision_recorded`.

### 13.1 Supervisor-directed worker collaboration

A leased supervisor may establish task-scoped communication routes between workers when consultation, dependency handoff, review clarification, or coordinated execution advances an accepted task. Each route identifies participants, linked tasks, allowed purpose, direction, transport, retention policy, and expiry.

Workers may exchange short task pointers, bounded questions, evidence references, checkpoint notices, and dependency results. Authoritative decisions, scope changes, approvals, verification outcomes, and completion state must still be written through Hexmem's authenticated APIs.

Communication policy enforces:

- both endpoints are authenticated and protocol-compatible;
- the route is authorized by the supervisor or task contract;
- messages carry actor identity, task pointer, idempotency key, and correlation ID;
- duplicate work is prevented by checking assignments before acting on a request;
- owner/verifier independence is preserved;
- messages cannot delegate action authority or expand tool, repository, production, or secret access;
- sensitive content follows project transport and retention policy;
- routes expire automatically when their purpose or linked tasks end.

Typed worker messages have an authoritative durable home. The store retains the bounded message body or an integrity-protected artifact reference together with routing metadata, acknowledgements, correlation, and result pointers. Retention follows project sensitivity policy; a transport-only message is never authoritative.

Where independent review is required, the verifier records a blind initial assessment before owner-verifier clarification. Subsequent clarification is retained as review evidence so communication cannot silently contaminate independence.

A worker receiving an out-of-scope request rejects it with a typed reason and notifies the supervisor. The supervisor can revoke or reroute communication at any time with a fenced, auditable operation.

Required collaboration events include `worker.route_opened`, `worker.message_available`, `worker.route_acknowledged`, `worker.route_rejected`, `worker.route_closed`, and `worker.result_available`.

## 14. Supervisor lease and succession

A project has at most one active supervisor lease. The lease uses fencing tokens, not wall-clock checks alone. A successor must atomically acquire a higher fencing token after expiry or explicit handoff. Mutations from a stale supervisor token are rejected.

Before taking over, a successor reads the durable event cursor, current assignments, blocked tasks, pending approvals, and protocol rollout state. Human operators may force a handoff with an auditable reason.

### 14.1 Supervisor as project manager

The supervisor is the accountable project manager and coordinator for the agent team. It reports to the human operator, who owns the goal, material scope changes, approval boundaries, and final priorities.

The supervisor is responsible for:

- translating human goals into explicit project and task contracts;
- choosing team topology, worker roles, models, assignments, and communication routes within approved policy;
- tracking dependencies, usage, capacity, schedule, risks, blockers, corrections, review state, and protocol convergence;
- preserving the critical path while scheduling parallel work;
- obtaining durable evidence and ensuring required independent checks occur;
- reporting concise status, material changes, decisions, and outcomes to the human;
- escalating when authority, scope, budget, safety, or product judgment requires a human decision;
- maintaining a recoverable handoff packet for supervisor succession.

A status report contains the current goal state, completed and active tasks, critical path, blocked work, recent evidence, worker roles and capacity, budget or usage concerns, risk changes, required decisions, and next planned actions. Reports are event-driven for material changes and periodic according to project policy. Delivery, human receipt, response deadline, and escalation SLA are durable states; overdue acknowledgement creates an escalation event.

The supervisor may make reversible coordination decisions inside the approved contract. It may not invent a new goal, widen execution authority, approve its own operator gate, conceal non-green evidence, or represent an inferred preference as a human decision.

Human approvals use a separate operator principal unavailable to worker agents. Approval proof is challenge-bound to the action digest, scope, task attempt, expiry, and supervisor fence, and supports explicit revocation. An agent-accessible bearer token, conversational paraphrase, or previous approval for a different artifact cannot count as human proof. Human decisions are stored separately with source, scope, time, expiry, and revocation state.

## 15. Scheduler and wakeups

The scheduler queries due, not-before, overdue, retryable-notification, expired-lease, and idle-claim conditions. It can run as a short-lived command under cron or a service manager; a daemon is optional.

Each scheduled action uses a durable idempotency key. Misfire policy is explicit: skip, run once, or catch up within a bounded window. A due task creates an outbox event but does not bypass assignment, capability, or approval gates.

Deployments declare an operating profile:

- `manual`: commands run only when invoked; no autonomous wakeup, retry, lease-renewal, or failover guarantee.
- `scheduled`: an external timer invokes the scheduler with documented maximum latency.
- `autonomous`: a continuously supervised scheduler provides prompt heartbeats, retries, wakeups, and failover.

A published guarantee matrix maps each feature to the minimum profile. `doctor` fails when configured guarantees exceed the active profile rather than implying automation that is not running.

## 16. Collective usage, internal state, and capacity-aware planning

Capacity awareness is collective. Every active actor, including the supervisor, publishes a normalized `CapacitySnapshot` at startup, task boundaries, request, and heartbeat. A reliable measurement is `known`; unavailable, ambiguous, sensitive, truncated, malformed, timed-out, or unsupported measurement is an explicit `unknown`. The supervisor is one actor in this rule, not an exempt control plane.

A snapshot identifies the actor, adapter, capability version, opaque shared `capacityPoolId`, source and confidence, resource dimensions, bounded operational signals, observation/source/expiry times, timeout, parser version, and warning codes. Known quota dimensions name `consumed` and/or `remaining`, exact unit, window start, reset, and hard/soft limit. Ratio-like values use normalized basis points. A bare percentage is invalid because it does not say used versus remaining; ambiguous direction becomes `unknown` and cannot satisfy a scheduling gate.

Operational signals are structured categories only: context pressure, rate limiting, repeated tool errors, compaction or handoff need, queue backlog, and review backlog. They may carry state, severity, and observation time, but never private prompts, raw tool errors, credentials, account identifiers, raw billing, or unrelated provider metadata.

The supervisor builds a fresh `TeamCapacityView` keyed by opaque shared capacity pools. It contains one entry for every active actor, including its own snapshot or explicit unknown, protected verifier/recovery reserve, and actor-specific adjustments. An actor may bind multiple snapshots to distinct private or shared pools. The supervisor distributes the complete view to every active worker; every worker acknowledges it before the view can drive coordinated work. Missing acknowledgements, stale views, and unknown or stale actor snapshots constrain planning rather than implying availability.

Every actor uses the acknowledged team view, not merely its own meter, to adjust task requests, cross-worker requests, concurrency, checkpoint and handoff timing, verifier/recovery reserve, and whether to ask the supervisor to reassign or provision. Shared-pool pressure applies to every member of that pool. Workers checkpoint before exhaustion; the supervisor protects critical-path and verifier capacity, atomically reserves shared hard limits, and reassesses after material updates. No task is revoked solely from a changed estimate: request a safe checkpoint and handoff first.

Capacity and internal-state evidence are advisory scheduling inputs. They cannot expand authority, waive independent review, change a task's pinned protocol, or justify unsafe partial deployment. Exact usage values remain ephemeral in the adapter/team-view exchange. Durable capacity-sensitive decisions record snapshot pointers, bounded reason codes, and chosen adjustments, not exact usage, prompts, or raw billing.

Required events include `agent.usage_requested`, `agent.usage_reported`, `agent.capacity_low`, `agent.capacity_unknown`, `agent.capacity_reset`, `team.capacity_view_built`, `team.capacity_view_delivered`, and `team.capacity_view_acknowledged`. Notifications remain pointer-only.

## 17. Worker provisioning and model selection

A supervisor holding the current fenced lease may provision workers when project policy permits it. Provisioning uses registered launch adapters, never arbitrary command strings supplied by task content. The reference local provisioners create a new tmux window or a supervised process, launch an allowlisted runtime adapter, inject a short-lived bootstrap credential through a protected channel, and wait for authenticated registration before assigning work.

The tmux provisioner and tmux notification transport are separate components. Creating a uniquely named isolated window is a supported local provisioning operation. Sending keystrokes into an existing interactive pane is deprecated as a coordination transport because it can race with human input. Use the acknowledged shared rendezvous instead; isolated terminal provisioning remains a separate capability.

A model registry describes available hosted and local models by capabilities, context limits, tool support, latency class, usage or cost policy, data-handling restrictions, and trust level. The supervisor selects a model by matching:

- task risk, tool, context, and reasoning requirements;
- worker and adapter capabilities;
- fresh remaining usage or local compute capacity;
- deadline and critical-path priority;
- project cost, concurrency, locality, and data-residency policy;
- required independence between owner and verifier.

The selected model, alternatives considered, capacity snapshot, policy rule, and concise rationale are recorded in an append-only launch decision. Model selection does not change the task's action scope. Tier 1 projects may require an explicit operator-approved model allowlist.

Provisioning is bounded by per-project and global concurrency ceilings, spawn rate limits, hard spend ceilings, usage or cost reserves, and immutable adapter/model allowlists. Launch adapters use fixed executable identities, typed argument templates, validated working directories, minimal environment maps, sandbox profiles, and idempotent launch IDs. Task content cannot inject argv, environment, model names, paths, or terminal commands.

Single-use bootstrap credentials are short-lived and audience-bound. They travel through a protected file descriptor, local socket, or restrictive temporary file—never argv, environment variables, logs, or tmux text. The provisioner tracks process group, tmux ownership, launch generation, and cleanup state so a successor can adopt or safely tear down orphans.

The supervisor must not silently download a model, install a runtime, expose a secret, reuse a human-owned pane, or launch outside declared project scope. Failed bootstrap, incompatible registration, or absent capacity causes teardown or quarantine with an auditable event.

Workers can also register without being spawned by the supervisor. Dynamically added hosted and local workers authenticate, advertise capabilities, pass conformance and trust checks, then enter the idle pool. Disablement blocks future claims and requires a safe checkpoint or handoff for active work.

Required provisioning events include `worker.spawn_requested`, `worker.spawned`, `worker.registered`, `worker.spawn_failed`, `worker.quarantined`, `worker.handoff_requested`, and `worker.stopped`.

## 18. Protocol-version convergence

The canonical version manifest records:

- protocol version;
- task-contract schema version;
- minimum and maximum compatible Hexmem coordination API versions;
- adapter API version and generated-content checksum;
- enabled optional capabilities.

Every agent reports its loaded manifest and capabilities at startup, heartbeat, and claim time. API compatibility uses an accepted range, but every active project epoch requires one exact content-addressed protocol digest for new claims. Signed manifests and a bootstrap challenge prove receipt of the canonical content; a self-reported version string is insufficient.

Each task pins its protocol digest, contract version, and policy epoch when claimed. Hexmem retains executable validation rules for every supported in-flight epoch. An upgrade never silently changes active task rules.

Coordinated upgrade sequence:

1. announce upgrade and stop new claims;
2. obtain per-worker receipt acknowledgements and drain or disable offline incompatible members;
3. drain active tasks or leave them pinned to the prior supported epoch;
4. back up the coordination store and verify reversible migrations;
5. upgrade Hexmem and verify capability discovery and prior-epoch execution;
6. upgrade the supervisor and runtime adapters;
7. run conformance and transport tests;
8. verify every enabled member reports the exact expected protocol digest;
9. resume claims.

Rollback reverses adapters and supervisor first, then uses the documented database compatibility path. A migration that cannot be safely reversed requires an explicit backup-and-restore procedure and release note.

## 19. Runtime adapters

The adapter system is provider-neutral. Claude Code and Codex are reference adapters, not privileged core types. A public Worker Adapter SDK lets Kimi-class hosted models, OpenAI-compatible servers, local inference engines, shell-driven agents, and future runtimes join without changing lifecycle policy.

Each adapter declares stable runtime identity, protocol/API compatibility, task and tool capabilities, usage-query and peer-communication support, trust and sandbox characteristics, health behavior, and checkpoint/resume support. New adapters must pass the same conformance suite as reference adapters.

All runtime adapters are thin. They:

- locate the canonical installed skill;
- expose the runtime's identity and capabilities;
- query and normalize runtime usage when supported;
- translate runtime lifecycle hooks into core CLI calls;
- provide pointer-only notification delivery where supported;
- report the loaded manifest and checksum.

Adapters do not fork policy text. Runtime-specific instruction files contain a short generated pointer and version marker. Tmux keystroke injection and terminal scraping are deprecated for inter-agent coordination. New notification routes use an authorized structured transport or the manual GitHub workflow in `docs/integrations/github.md`; active routes migrate at an acknowledged task boundary. A future GitHub adapter carries pointers, not authoritative task content.

## 20. Installer, doctor, and linter

`init` and `install`:

- detect supported runtimes and Hexmem capabilities;
- render a dry-run diff before mutation;
- create backups before modifying runtime configuration;
- write user-scoped secrets with restrictive permissions;
- generate adapter pointers from the canonical skill;
- remain idempotent;
- provide a tested uninstall and rollback path.

`doctor` checks identity uniqueness, protocol compatibility, adapter checksums, task API capabilities, supervisor lease state, transport delivery, scheduler freshness, usage-query freshness and normalization, provisioner boundaries, file permissions, and secret/public-safety policy.

`lint` validates task contracts, risk-tier reviewer rules, gate dependencies, action scopes, protocol compatibility, schema examples, and public-safe repository content.

## 21. Legacy migration

Hexmem changes ship additively:

1. create new normalized coordination tables and capability discovery;
2. leave existing task APIs readable and operational only for explicitly legacy projects;
3. provide a dry-run importer for recognized legacy context fields;
4. require explicit confirmation before converting ambiguous assignments;
5. run new enforcement only for projects opting into the structured coordination capability;
6. emit deprecation warnings with a documented support window;
7. preserve an export path back to the legacy representation while supported.
8. progress each project through explicit `observe`, `warn`, and `enforce` modes;
9. record migration checksums and apply each schema change and migration-log entry atomically.

For a project in structured `warn` or `enforce` mode, every legacy mutation entry point either routes through the same authenticated state-machine service or rejects the mutation. Legacy APIs become read-only for migrated tasks and cannot directly complete, verify, reassign, or overwrite structured context. Negative compatibility tests cover every old mutation tool and transport.

The importer never treats an unverified free-form identity as authenticated proof.

## 22. Public-safety boundary

Repository contents use fictional identities, temporary directories, fake repositories, mock services, and non-routable example addresses. The following are prohibited from fixtures, documentation, commit messages, and release artifacts:

- personal identities and home-directory paths;
- real hostnames, SSH aliases, terminal sessions, and internal addresses;
- live task IDs, memory references, schedules, incidents, and operational state;
- real repository commits, production commands, configuration values, and notification endpoints;
- credentials, tokens, keys, private memory, and logs.

CI combines standard secret scanning with custom deny-pattern and allowlist checks. Source protocol files are rewritten and generalized; no private operational file is copied verbatim.

Public-safety verification scans the working tree, every reachable Git object and public ref, generated archives, release assets, packages, SBOMs, examples, documentation, and commit metadata. Semantic detectors cover personal identity linkage and operational facts that ordinary credential scanners miss. Any pre-existing public-history exposure is handled through a private incident process with human-approved history remediation or clean-root recreation before release; tip-only deletion is insufficient.

## 23. Testing strategy

### 23.1 Hexmem

- unit tests for authorization and typed errors;
- migration and rollback tests from supported schema versions;
- state-machine and property tests for lifecycle invariants;
- concurrency tests proving exactly one atomic claimant wins;
- tests proving owners cannot satisfy verifier criteria;
- outbox transaction, acknowledgement, retry, cursor, and dead-letter tests;
- fencing-token tests for supervisor succession;
- capacity-snapshot retention, freshness, authorization, and spoof-resistance tests;
- role-conflict, reassignment, and separation-of-duties tests;
- collaboration-route and project-report authorization tests;
- crash and power-loss injection between evidence, transition, outbox, and acknowledgement writes;
- multi-process SQLite contention, `BEGIN IMMEDIATE`, replay, and busy-timeout exhaustion;
- every legacy mutation path against structured `warn` and `enforce` projects;
- artifact or criterion revision invalidation of prior approvals;
- duplicate agent identities sharing one principal, credential lineage, or conflict domain;
- shared capacity-pool reservations under simultaneous assignment;
- successor consumption and processing of prior-supervisor events;
- forged, replayed, expired, and revoked human approvals;
- exact-digest claim freeze, offline-agent drain, and prior-epoch task execution;
- API compatibility tests for legacy clients.

### 23.2 Super-Agent

- task-contract schema fixtures and property tests;
- adapter contract and generated-hash tests;
- installer idempotence, backup, uninstall, and rollback tests in a temporary home;
- scheduler misfire and idempotency tests;
- usage-query parsing, normalization, stale-data, unsupported-runtime, reserve-policy, and capacity-aware scheduling tests;
- third-party and local adapter SDK conformance fixtures;
- model-policy and provisioner allowlist, rate, cost, secret, pane-ownership, and teardown tests;
- collaboration-route authorization, expiry, dedupe, scope rejection, and owner/verifier-separation tests;
- role-topology planning and adversarial-review fixtures;
- typed refusal, honest contract restatement, safe alternative, repeated refusal escalation, and refusal-shopping prevention tests;
- malformed or sensitive `/usage` output and provider-format drift tests;
- prompt, argument, environment, path, and model injection against every provisioner;
- bootstrap leakage checks for process listings, logs, pane scrollback, and crash artifacts;
- orphan adoption and teardown after supervisor death;
- interrupted installer rollback, symlink and time-of-check/time-of-use attacks, and permission restoration;
- transport failure and polling-recovery tests;
- CLI exit-code and typed-error tests;
- working-tree, complete-history, public-ref, archive, package, SBOM, and semantic public-safety scans.

### 23.3 End to end

Run synthetic multi-agent scenarios for:

- lower-tier documentation work;
- Tier 1 code change with independent verification;
- production action requiring operator approval;
- cross-repository dependency chains;
- duplicate atomic claims;
- review failure and correction;
- failed completion notification recovered through polling;
- supervisor loss and fenced succession;
- coordinated upgrade while one task remains pinned to the prior protocol;
- rollback after a failed compatibility check;
- worker capacity exhaustion, protected verifier reserve, safe checkpoint/handoff, and capacity reset;
- dynamic registration, role assignment, disablement, and replacement of a synthetic local worker;
- supervisor-provisioned tmux worker with policy-based model selection and clean teardown;
- adversarial challenge followed by correction and independent verification;
- supervisor-directed specialist consultation and cross-task dependency handoff without authority transfer;
- human decision request, response recording, and project status reporting;
- worker refusal followed by honest negotiation, versioned acceptance, and safe completion;
- binding review evidence to one artifact generation and invalidating it after correction.

## 24. Security and supply chain

Both repositories require minimal CI permissions, pinned workflow actions, dependency review, secret scanning, software bills of materials, reproducible lockfiles, protected release workflows, signed tags, and published checksums.

`santyr/super-agent` ships a threat model covering impersonation, alias principals, self-review, stale approval reuse, task hijacking, refusal shopping, replay, stale supervisor authority, notification loss, capacity spoofing, unsafe spawning, bootstrap leakage, model-policy bypass, peer-message scope escalation, false human-decision attribution, evidence tampering, adapter drift, downgrade claims, and malicious fixtures.

The code license is Apache-2.0 for its explicit patent grant. Documentation may remain under Apache-2.0 initially to avoid dual-license ambiguity. Each repository includes `SECURITY.md`, contributing guidance, a developer certificate of origin, code of conduct, support policy, and disclosure instructions.

## 25. Release sequence

1. Verify every target repository has a sanitized public history and passes complete-object, ref, archive, package, and semantic public-safety scans.
2. Publish the signed, dependency-light Super-Agent contract-schema prerelease.
3. Implement and release the backward-compatible Hexmem coordination capability set against that exact schema digest.
4. Verify migration, legacy-bypass, compatibility, security, crash, and concurrency suites.
5. Implement the full Super-Agent starter kit against the released schema and Hexmem capability range.
6. Run the full cross-repository conformance matrix.
7. Publish a prerelease of Super-Agent with signed tag, checksum, SBOM, and migration guide.
8. Upgrade a synthetic multi-agent environment and validate convergence and rollback.
9. Upgrade real worker environments only at a task boundary; verify every enabled agent reports the exact protocol digest before resuming dispatch.
10. Promote to stable after the prerelease observation window and resolution of blocking findings.

Publication is green only when both repositories pass their own test suites, the cross-repository conformance suite, installer smoke tests, public-safety scans, and independent review.

## 26. Success criteria

The design is successful when:

- coordination invariants are enforced by authenticated APIs rather than prose alone;
- no task can be self-reviewed or completed out of order;
- no approval from an older attempt or artifact generation can complete changed work;
- competing workers cannot both claim one task;
- completion is visible despite a failed notification transport;
- supervisor failover cannot create two valid dispatch authorities;
- incompatible agents cannot accept new work;
- active tasks retain their original protocol contract through upgrades;
- supervisors can query fresh worker usage and make auditable capacity-aware assignments without treating unknown usage as unlimited;
- supervisors can provision bounded workers and choose models only within explicit policy;
- hosted and local workers can join through one conformance-tested adapter contract without gaining implicit trust;
- task phases receive appropriate roles while adversarial and verification duties preserve required independence;
- task negotiation can clarify or safely reshape work without disguising intent or bypassing a binding refusal;
- supervisors can establish auditable worker-to-worker routes without creating duplicate assignments or bypassing task authority;
- the supervisor gives the human accurate status and never fabricates approval or conceals non-green evidence;
- runtime adapters demonstrably share one canonical protocol;
- installation and rollback are idempotent and tested;
- public artifacts contain no private operational data;
- all enabled workers converge on one verified protocol digest before new work resumes.
