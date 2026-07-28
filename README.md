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
