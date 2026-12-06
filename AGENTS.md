# AGENTS.md — Catraca

Entry point for agents working on this repository. **Read before starting.**

## What this is

MVP for selling tickets to small events (bar shows, workshops, meetups), built in agent mode with Spec-Driven Development (SDD).

Product behavior is defined by the **brief** (rules R01–R13), the **simulated gateway**, and the **Evaluator flow**. The source of truth for *what* must exist is `docs/PRD.md`; the source of truth for *how it is verified* is the Evaluator flow in the README.

## Harness commands (all from the repo root)

| Command | What it does |
|---|---|
| `make up` | Brings everything up from a clean clone (containers + migrations + seed). No other step. |
| `make down` | Tears down everything `up` started (no project container keeps running). |
| `make gates` | Runs automated tests and linters. Must pass on `main`. |
| `make seed` | (Re)loads the seed — idempotent (running again neither duplicates nor breaks). |

## Project rules (non-negotiable)

1. **The implementer does not evaluate.** Each feature is evaluated against its contract by an agent with a separate context (fresh session or empty-context subagent). The generated report is **immutable** after it is committed.
2. **A feature alone does not count.** The rules only hold when the features meet. Every cross-feature criterion must appear in the contract of at least one of the involved features.
3. **Concurrency (R07) is proven, not assumed.** Seat reservation must be atomic. Run the burst from step 15 of the Evaluator flow multiple times, on fresh events, before trusting it.
4. **A green report is a promise; the Evaluator flow is the bill.** After the last merge, run the full flow against `main` from a clean clone.
5. **Price snapshot.** Revenue uses the price in effect at the time of each purchase (R12), never the event's current price.
6. **`checkedIn` is a separate field, not a status.** `declined` releases the seat; `cancelled` and `refunded` are terminal (no late gateway response changes them — R11).

## Artifact map

| Artifact | Path |
|---|---|
| PRD | `docs/PRD.md` |
| Project state | `docs/state.json` |
| Spec / plan / contract / reports | `features/<feature-id>/` |
| Harness | `Makefile`, `scripts/`, `docker-compose.yml` |
| Product code | `app/` |
| README (addresses, credentials, decisions) | `README.md` |

## Workflow

1. Read the PRD (`docs/PRD.md`) and the current state (`docs/state.json`).
2. To implement a feature: read `features/<id>/spec.md`, `plan.md` and `contract.md`.
3. Implement on a dedicated branch (one feature per branch, integrated via PR). Features in the same wave may be developed in parallel (worktrees).
4. Do **not** mark a feature done until an evaluation report (from another agent) approves every item in the contract.
5. Update `docs/state.json` with the status and the path of the most recent report.
6. If a later feature regresses another, the regression is caught by the Evaluator flow run on `main` — fix it in the feature that introduced it.
