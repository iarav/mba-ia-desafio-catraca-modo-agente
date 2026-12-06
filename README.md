# Catraca — MVP for selling tickets to small events

MVP built in agent mode (Spec-Driven Development) for selling tickets to bar shows, workshops and meetups. Product behavior is defined by the brief (rules R01–R13) and verified by the **Evaluator flow** in the final section of this README.

> **Status**: repository bootstrapped. Items marked `<TO FILL>` are filled in as the implementation waves progress.

## 1. How to run

Prerequisites:

- Git, Docker and Docker Compose
- Node.js LTS (18+)

Commands (all from the repo root):

```bash
make up      # brings everything up from a clean clone: containers + migrations + seed
make gates   # runs the gates (automated tests + linters)
make down    # tears down everything the startup started
```

`make up` leaves the product reachable with the seed loaded, **with no other step**. `make down` tears everything down (no project container keeps running).

## 2. Addresses

| Service | Address |
|---|---|
| Product (`$WEB`) | `http://localhost:3000` |
| Partner API (`$API`) | `http://localhost:3000/api/partner` |

## 3. Credentials (from the seed)

| Account | Email | Password |
|---|---|---|
| Organizer A | `<TO FILL>` | `<TO FILL>` |
| Organizer B | `<TO FILL>` | `<TO FILL>` |
| Participant | `<TO FILL>` | `<TO FILL>` |

Partner key (`$KEY`): `<TO FILL>`

> Organizer accounts come from the seed (there is no organizer sign-up in the product). The partner key is sent in the `X-Api-Key` header of every API route.

## 4. Artifact map

| Artifact | Path |
|---|---|
| PRD | [`docs/PRD.md`](docs/PRD.md) |
| Project state | [`docs/state.json`](docs/state.json) |
| Spec, plan, contract and reports per feature | [`features/`](features/) |
| Agent entry point | [`AGENTS.md`](AGENTS.md) |
| Harness (commands + scripts) | [`Makefile`](Makefile), [`scripts/`](scripts/) |
| Product code | [`app/`](app/) |

### Features

| ID | Feature | Spec / Plan / Contract | Reports |
|---|---|---|---|
| F1 | Events & Catalog | `features/f1-events/` | `features/f1-events/reports/` |
| F2 | Accounts & Access | `features/f2-accounts/` | `features/f2-accounts/reports/` |
| F3 | Payment Gateway | `features/f3-payment-gateway/` | `features/f3-payment-gateway/reports/` |
| F4 | Tickets & Purchase | `features/f4-tickets/` | `features/f4-tickets/reports/` |
| F5 | Partner API | `features/f5-partner-api/` | `features/f5-partner-api/reports/` |
| F6 | Check-in | `features/f6-check-in/` | `features/f6-check-in/reports/` |
| F7 | Dashboard | `features/f7-dashboard/` | `features/f7-dashboard/reports/` |

### Parallel wave PRs

- `<TO FILL: links to the PRs of the wave implemented in parallel>`

## 5. Decisions

- **Stack and why**: `<TO FILL>`.
- **How R07 is guaranteed under concurrency**: `<TO FILL>` — atomic seat reservation, with proof (the burst from step 15 of the Evaluator flow run repeatedly).
- **How the gateway's async response was implemented**: `<TO FILL>` — idempotent callbacks that never change an already cancelled/refunded ticket (R11).
- **How evaluation was isolated from the implementer**: each feature is evaluated by an agent with a separate context (fresh session / empty-context subagent), against the feature contract; the report is immutable after commit.

## 6. Delivery rules

One project per repository; the parallel-wave PRs remain visible on GitHub (branches may be deleted after merge).

---

## Evaluator flow

The flow below is **public** and is the final verification of the product. Here, `$WEB` and `$API` are the addresses from section 2 and `$KEY` is the key from section 3. The organizer A, organizer B and participant accounts come from the seed.

<TO FILL: the 18 steps of the Evaluator flow, transcribed as an executable checklist — they are the integration spec.>

The detailed acceptance criteria (Environment and harness, Product, Partner API, Specification, Evaluation and state, Parallelism and delivery) are in `docs/PRD.md`.
