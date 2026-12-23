# Riskstorming and designing for change

- **Slug:** `riskstorming`
- **Curriculum:** `docs/curriculum/roadmap.txt`, section "Special Topic: Fundamentals of Frontend Architecture — Riskstorming, Designing for Change & Evolving Systems"
- **Work lives in:** [RISKSTORMING.md](../RISKSTORMING.md) here, over [architecture.mmd](../architecture.mmd)
- **Status:** in progress

## Goal

Find the top architectural risks component by component, prototype the worst one, and record the design-for-change decision.

## Steps

### 1. Define drivers and visualize with C4 (Agent)

**Result:** Drivers in [ARD.md](../ARD.md); diagram in [architecture.mmd](../architecture.mmd). See [c4-visualization.md](c4-visualization.md).

### 2. Run the riskstorming session (You)

**You:** walk [RISKSTORMING.md](../RISKSTORMING.md) component by component, re-score L and I, add missing risks. The draft has 10 pre-filled risks; its scores are the agent's guess.

**Result:** Not run.

### 3. Prototype the highest-risk area (Agent, after step 2)

Mitigation work already in the repo, which changes the "Gap" column of the draft but not the user's scores:

- Risk 2, no post-deploy smoke test: `scripts/smoke.mjs` plus a CI step after `lab:deploy`. `pnpm smoke --prod` was `ok` for both live URLs on 2026-12-20.
- Risk 9, dependency-cruiser not installed: installed in `apps/lab-hub`, `lint:deps` runs inside `pnpm lint`; 10 modules and 12 dependencies cruised with no violations; the TS parser concern from [PREFERENCES](../agents/PREFERENCES.md) does not apply while the repo is on TypeScript 5.9.
- Risk 8, statuses not checked: `check-agents` now fails if a `done` row has no link to an existing note or app.

**Result:** Not started as a prototype; the user picks the risk.

### 4. Write the ADR and share findings (You decide, Agent writes)

**Result:** Not started. File will be the next free number in `docs/adr/` (not `003-`).

## Waiting on the user

- Run the riskstorming session and re-score.
- Pick the risk to prototype.

## Takeaways

_Fill in after step 4._

## Log

- 2026-12-20: note created; three draft gaps closed by tooling (risks 2, 8, 9); next: user runs the session.
- 2026-12-21: `apps/lab-hub` replaced by `site/` ([ADR-0010](../adr/0010-lab-docs-site-is-a-next-static-export.md)); risk 9's `lint:deps` moved with it: 49 modules and 84 dependencies cruised in `site/`, no violations.
