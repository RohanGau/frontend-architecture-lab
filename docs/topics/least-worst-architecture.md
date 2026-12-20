# The least worst architecture

- **Slug:** `least-worst-architecture`
- **Curriculum:** `docs/curriculum/roadmap.txt`, section "Special Topic: The Least Worst Architecture — Frontend Architecture Decision-Making"
- **Work lives in:** `docs/` here: [ARD.md](../ARD.md); the ADR will be `docs/adr/0008-rendering-architecture.md` (this repo's numbering, not `002-`, see [PREFERENCES](../agents/PREFERENCES.md))
- **Status:** in progress

## Goal

Choose a rendering architecture by ranked quality attributes and a scored matrix, and record which trade-offs were accepted on purpose.

## Steps

### 1. Draft the Architectural Requirements Doc (Agent drafted)

**Result:** [ARD.md](../ARD.md): 3 business goals, 5 hard constraints, 3 ASRs, all taken from [ADR-0001](../adr/0001-docs-first-one-app-per-topic.md) to [ADR-0007](../adr/0007-web-vitals-budgets-gate-every-lab.md).

### 2. Set the trade-off sliders (You)

**Result:** Proposed order, strict, no ties: 1 maintainability, 2 initial load performance, 3 developer experience, 4 multi-team scalability, 5 offline resilience. **Not confirmed by the user.**

### 3. Score options in a decision matrix (You, after step 2)

Candidates: traditional SPA, islands (Astro), client-side micro frontends, scored `+`, `-`, `o` against the ranked attributes.

**Result:** Not started. Scores are the user's judgment and are not pre-filled.

### 4. Record the choice in an ADR (You decide, Agent writes)

**Result:** Not started. Target file `docs/adr/0008-rendering-architecture.md`, written with the `write-adr` skill after step 3. Evidence available for the ADR: react-app (SPA) measured LCP 763 ms, all Lighthouse categories 1.00; hub (server-rendered HTML, no JS) LCP 644 ms, a11y 1.00 ([ADR-0007](../adr/0007-web-vitals-budgets-gate-every-lab.md)).

## Waiting on the user

- Confirm the slider order in [ARD.md](../ARD.md).
- Fill the decision matrix.
- Decide, then have the agent write ADR-0008.

## Takeaways

_Fill in after step 4._

## Log

- 2026-12-20: note created; ARD drafted earlier the same day; next: user confirms the slider order.
