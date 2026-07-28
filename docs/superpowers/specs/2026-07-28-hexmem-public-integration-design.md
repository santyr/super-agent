# Hexmem Safe Publication and Super Agent Integration Design

Status: proposed for operator review.

## Goal

Publish [`santyr/hexmem`](https://github.com/santyr/hexmem) only after proving that its prospective public tree and complete public history contain no sensitive material. Once anonymous access is verified, document Hexmem as an optional durable coordination store for Super Agent.

The result must be reusable by unrelated projects. It must not expose host identities, credentials, private memories, operational topology, production databases, logs, backups, or incident artifacts.

## Current state and source boundary

- The GitHub repository exists but is private, empty, and has no branches.
- A standalone source checkout is the candidate tree.
- Its local `main` and stale remote-tracking refs retain older history and therefore are not publication history.
- The live monorepo contains unrelated private deployment material; it is not a publication source.
- The quarantined incident repository is evidence only. No ref, commit, tree, or blob from it may be pushed.

Publication uses an isolated clean-root repository built from an explicitly audited export of the standalone candidate tree. The old standalone and quarantined histories are never connected as remotes or fetched into the clean-root repository.

## Safety gates

All gates are fail-closed. Any unresolved finding leaves `santyr/hexmem` private and empty.

### 1. Candidate-tree allowlist

The prospective tree may contain source, migrations, generic tests and fixtures, package metadata, public documentation, license material, and generic seed data.

The clean root must include the approved Apache-2.0 license, matching package metadata, and complete notices for redistributed third-party material. Missing or conflicting license information blocks publication.

It must exclude:

- databases, journals, snapshots, dumps, caches, logs, coverage, and build output;
- `.env` files, credentials, tokens, private keys, certificates, macaroons, runes, or wallet data;
- private prompts, agent transcripts, raw memories, identity records, social data, or production observations;
- host paths, usernames, addresses, internal service names, node identifiers, account identifiers, or deployment topology;
- remediation artifacts, backups, patches containing deleted secrets, and Git metadata from any prior repository.

The allowlist is derived from tracked candidate files, not a broad directory copy. Symlinks are rejected unless manually justified and proven to remain inside the public tree.

### 2. Content and history scanning

Scan the exported tree before committing, then scan every blob reachable from the prospective clean-root history after committing.

Required checks:

- strong credential and private-key signatures;
- provider-token, authorization-header, and secret-assignment patterns;
- high-entropy candidates with manual review of every hit;
- sensitive filename and path patterns;
- private host, identity, operational, and incident vocabulary;
- binary-file inventory and MIME review;
- submodule, symlink, and Git LFS pointer inventory;
- exact comparison between the reviewed export and the committed tree.

Scanner success with no implemented checks is not evidence. Commands must report what was scanned and fail when expected test fixtures are inserted.

### 3. Functional and supply-chain verification

From the isolated candidate:

- install dependencies from the lockfile;
- run the complete test, build, typecheck, and lint surfaces that actually exist;
- run the package vulnerability audit and classify any remaining advisory;
- verify package contents do not include excluded material;
- confirm examples and setup instructions use placeholders only.

No live database, production MCP service, or operator credential is used during verification.

### 4. Independent review

Publication is Tier 1 because an error is irreversible once cloned. The implementation owner cannot pass the review criterion.

The verifier independently checks:

- candidate provenance and excluded-history isolation;
- every scanner result and manual disposition;
- test and package evidence;
- the exact prospective commit;
- absence of credential-rotation requirements, or proof that required rotations are complete;
- the final public tree and anonymous clone after visibility changes.

## Publication sequence

1. Produce the isolated allowlisted export in a new temporary directory.
2. Run tree scans and functional gates.
3. Initialize a new Git repository and create one reviewed root commit.
4. Re-run complete-history scans against that single-root history.
5. Obtain independent PASS against the exact commit.
6. Push the reviewed root to the still-private, empty `santyr/hexmem` remote.
7. Verify the private remote SHA and tree.
8. Change visibility to public.
9. Verify unauthenticated metadata, README access, archive access, and cloneability.
10. If post-public verification differs from reviewed state, immediately return the repository to private and begin incident handling.

The remote must remain empty until the exact clean-root commit is ready. Visibility must remain private until after the private push is verified.

## Super Agent and Hexmem responsibilities

Super Agent defines coordination behavior:

- task contracts, roles, authority, and dependencies;
- owner/verifier separation;
- capacity-aware assignment and handoff;
- evidence requirements and terminal transitions;
- provider-neutral adapter boundaries.

Hexmem supplies optional durable state:

- searchable task and verification records;
- append-only facts, lessons, events, and observations;
- restart-safe ownership and progress;
- search-before-write deduplication;
- sensitivity labels and bounded retrieval context;
- routing outcomes that help later supervisors improve assignment choices.

Super Agent remains usable without Hexmem through another conforming durable store. Hexmem does not gain execution authority and never decides whether an external action is permitted.

## Integration flow

1. The supervisor creates a task contract in Hexmem and receives a stable task identifier.
2. A notification transport sends only the identifier and wakeup metadata to the assigned worker.
3. The worker loads the authoritative contract, claims it idempotently, and records evidence against its pinned generation.
4. For Tier 1 work, a distinct verifier independently records the review result.
5. Hexmem derives completion only from satisfied criteria; chat or transport delivery is not completion.
6. Agents search before durable writes and reference existing records instead of duplicating findings.
7. Capacity-sensitive decisions store snapshot pointers, bounded reason codes, and adjustments—not exact meter values.
8. After completion, routing observations provide evidence for future assignment policy.

Unavailable Hexmem is a degraded-memory condition. Agents may continue only when the task contract permits another authoritative store; they must not silently downgrade durable or independent-review requirements.

## Public documentation changes

After Hexmem is verifiably public:

- add a concise “Using Hexmem” section to the Super Agent README;
- add `docs/integrations/hexmem.md` with installation-neutral architecture, flow, examples, privacy boundaries, and failure behavior;
- link to the public Hexmem README instead of copying version-sensitive installation commands;
- add reciprocal Super Agent documentation to Hexmem if its public README lacks the relationship;
- add tests that reject a private, missing, or malformed integration link and require the authority/privacy caveats.

The documentation must describe Hexmem as an enhancement and reference implementation, not a mandatory hidden dependency.

## Rollback and incident response

Before publication, any finding stops the process with no remote mutation.

After publication, a suspected exposure triggers:

1. make the repository private;
2. preserve evidence without redistributing sensitive blobs;
3. identify all reachable sensitive material and affected credentials;
4. rotate or revoke credentials when exposure requires it;
5. rebuild a new clean-root repository rather than rewriting the contaminated public history in place;
6. repeat every gate and independent review before republication.

## Acceptance criteria

- `santyr/hexmem` contains exactly one independently reviewed clean-root lineage.
- Complete-history and tree scans are substantive, mutation-tested, and green.
- Functional, package, and dependency gates are green or have reviewed public-safe dispositions.
- No unresolved sensitive material or credential action remains.
- Apache-2.0 licensing and third-party notices are complete and internally consistent.
- Anonymous public access and cloneability are verified.
- Super Agent links to Hexmem and explains the optional integration, benefits, privacy rules, authority boundary, and degraded-memory behavior.
- Both repositories identify the exact commits reviewed and published.
