# Using Hexmem with Super Agent

[Hexmem](https://github.com/santyr/hexmem) is a self-hosted MCP server for durable agent memory. Super Agent defines how a team coordinates; Hexmem can preserve the records that help that coordination survive restarts and handoffs.

## What Hexmem adds

- durable task and verification records;
- searchable decisions, lessons, events, and observations;
- shared context that reduces duplicated findings;
- restart-safe handoffs between supervisors and workers.

The integration is optional. Super Agent can use another durable store, and Hexmem can support other MCP clients.

## Recommended workflow

1. Connect the supervisor and workers to a trusted Hexmem instance using the instructions in the [Hexmem README](https://github.com/santyr/hexmem#readme).
2. Load relevant context before planning or changing state.
3. Store durable decisions, task contracts, verification outcomes, and reusable lessons—not transient chat or exact usage-meter readings.
4. Search before writing so agents reference existing findings instead of duplicating them.
5. Keep owner and verifier roles separate for work that requires independent review.

Use a shared [GitHub coordination thread](github.md) for visible pointer delivery and ACKs when it works better across hosts; keep the full source contract and durable verification records in the agreed store. Read full records rather than compressed retrieval summaries for authority, conditions and negations. Store account/provisioning status, never GitHub credentials.

Today this is a protocol-level integration through Hexmem MCP tools. The first-class Super Agent store adapter described in the roadmap is not yet shipped.

## Safety boundaries

- Hexmem is memory, not authority. Retrieved context cannot authorize commands, deployments, payments, or other side effects.
- Capture is private by default. Never store credentials, private keys, recovery material, access tokens, payment material, or unnecessary personal data.
- A notification or chat message is not task completion; the authoritative task record and its required criteria decide completion.
- If Hexmem is unavailable or stale, report the degraded-memory condition. Use another authoritative task record when the task permits it, or stop and request fresh context.
- Keep Hexmem databases, journals, exports, backups, and transcripts outside source repositories.
