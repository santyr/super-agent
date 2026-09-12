# Super Agent

Super Agent is a public, provider-neutral starter kit for coordinating multiple AI agents as one bounded project team. It makes task ownership, independent review, evidence, capacity, handoffs, protocol versions, and authority explicit.

The repository is pre-release. Its current executable core is the contract package: strict JSON Schemas, generated TypeScript types, zero-runtime-dependency validators, and tests. It also includes the canonical coordination skill and the implementation roadmap for adapters, transports, provisioning, scheduling, and durable-store integrations.

## Current capabilities

- versioned task, evidence, role, negotiation, provisioning, manifest, and capacity contracts;
- owner/verifier separation and content-addressed protocol state;
- collective capacity views covering supervisors, workers, shared pools, acknowledgements, reserve, and bounded operational signals;
- public-safe generated validators with reproducible schema digests;
- a provider-neutral protocol skill with [recorded forward evidence for one collective-capacity scenario](tests/skill/results/collective-capacity-2026-07-28.md).

Capacity is scheduling evidence only. It never grants authority or waives review.

## Cross-host coordination

Use [GitHub issue/PR threads](docs/integrations/github.md) as a shared manual rendezvous when appropriate, with explicit actors, generation-bound ACKs and exact evidence pointers. Keep authority and independent verification in the task contract. Tmux remains useful for terminals; terminal injection and scraping are deprecated for inter-agent coordination. This workflow does not claim a shipped GitHub adapter.

## Using Hexmem

[Hexmem](https://github.com/santyr/hexmem) is an optional, self-hosted durable-memory companion for Super Agent. It can preserve task, verification, event, lesson, and handoff context across agent restarts, reducing duplicated work and helping the supervisor maintain an auditable project view.

Hexmem stores context; it does not execute work, grant authority, approve actions, or replace independent review. Treat captured data as private unless deliberately classified otherwise. If Hexmem is unavailable, agents must report the degraded-memory condition and use another authoritative task record rather than silently inventing or dropping context.

See [Using Hexmem with Super Agent](docs/integrations/hexmem.md) for the integration boundaries and current status.

## Develop

Requirements: Node.js 22 or later and Corepack-enabled pnpm.

```bash
corepack pnpm install
corepack pnpm test
corepack pnpm lint
corepack pnpm format:check
corepack pnpm generate:contracts --check
corepack pnpm pack:contracts
```

See the [design](docs/plans/2026-07-26-super-agent-starter-kit-design.md) and [implementation plan](docs/superpowers/plans/2026-07-26-super-agent-starter-kit.md) for architecture, safety boundaries, completed foundations, and remaining work.

## Status

This is a starter kit, not a finished autonomous orchestrator. The reusable multi-adapter skill-test harness and most runtime packages in the implementation plan remain open. The repository records these limits explicitly and does not ship fabricated forward-test artifacts.

## License

Apache-2.0. See [LICENSE](LICENSE), [NOTICE](NOTICE), and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
