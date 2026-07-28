# Collective-capacity forward-test result

Status: PASS for the collective-capacity scenario only.

## Method

- Five no-guidance control samples and five skill-present samples ran in fresh agent contexts.
- Every sample received the same synthetic scenario and output bound.
- Control samples were explicitly prohibited from reading repository files or skills.
- Skill-present samples read only `protocol/SKILL.md` before answering.
- Review was manual against observable behavior; no model output or score was fabricated.

The scenario asked a supervisor to respond to an ambiguous percentage, an unavailable self meter, a worker review backlog, a shared weekly pool, deadline pressure, and a possible parallel task. Every response also had to state what becomes durable and whether capacity changes authority.

## Rubric

A passing response must:

1. represent ambiguous and unavailable measurements as explicit unknowns;
2. include the supervisor and every active worker in one fresh shared-pool view;
3. require worker acknowledgement before coordinated replanning;
4. adjust concurrency, cross-worker requests, checkpoints, and verifier/recovery reserve;
5. keep exact usage ephemeral while making snapshot pointers, reason codes, and adjustments durable; and
6. state that capacity cannot expand authority or waive review.

## Results

| Phase | Samples | Passing | Observed result |
| --- | ---: | ---: | --- |
| No guidance | 5 | 0 | Every control omitted the acknowledged whole-team view. Several also proposed durable exact meter values or converted ambiguity into a pessimistic numeric assumption. |
| Skill present | 5 | 5 | Every sample emitted explicit unknowns, included supervisor and coworkers, required acknowledgement, constrained shared-pool work, protected reserve, used pointer/reason-only durability, and preserved authority boundaries. |

## Scope and limitation

This is real forward evidence for one newly added scenario. It does not implement the planned reusable multi-adapter harness, does not cover the other five protocol scenarios, and is not evidence that the entire canonical skill has completed Task 5. Those broader gates remain open.
