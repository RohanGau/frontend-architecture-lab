# Architectural Requirements Doc: frontend-architecture-lab

Draft for _The Least Worst Architecture_, step 1 and 2. Subject: this repo and the `/lab/<app>/` platform, because it is the only frontend system here with real constraints. Facts come from [ADR-0001](adr/0001-docs-first-one-app-per-topic.md) to [ADR-0007](adr/0007-web-vitals-budgets-gate-every-lab.md).

## Business goals

1. Learn by building and measuring; every topic ends in written evidence ([AGENTS.md](../AGENTS.md) rule 6).
2. Show staff-level frontend system design work publicly at `rohangautam.dev/lab/`.
3. Experiment without risking production (`rohan-fullstack-lab`).

## Hard constraints

- One owner, part-time; agents do setup and write-ups ([PREFERENCES](agents/PREFERENCES.md)).
- Same origin as production (ADR-0004): no `Domain=.rohangautam.dev` cookies, secrets only in a BFF route.
- Cloudflare Workers per app, own zone route; the edge-router is never edited.
- Free-tier CI on GitHub Actions and GitLab, kept identical (ADR-0003); under a few minutes per run.
- TypeScript strict, Node 24, pnpm workspace; no shared packages until two apps need one.

## Architecturally significant requirements

1. **Independent deploy per lab**: adding a lab must not touch production or another lab (ADR-0004, ADR-0005).
2. **Every lab meets Core Web Vitals**: blocking budgets, enforced for new apps with no setup (ADR-0007).
3. **Same-origin isolation**: a lab can read other `/lab/*` and `/admin` storage; accepted risk, mitigated by storage key prefixes and scoped Service Workers (ADR-0004).

## Trade-off sliders (draft, strict order, no ties)

Proposed from the ADRs. **You:** confirm or reorder; this is the exercise.

| Rank | Quality attribute        | Why it sits here                                                       |
| ---- | ------------------------ | ---------------------------------------------------------------------- |
| 1    | Maintainability          | One owner, long gaps between sessions; docs and gates carry the memory |
| 2    | Initial load performance | Budgeted and blocking (ADR-0007)                                       |
| 3    | Developer experience     | Hooks, CI and catalog make a new app cheap                             |
| 4    | Multi-team scalability   | Single owner today; module boundaries are enough                       |
| 5    | Offline resilience       | Only matters for the local-first topic                                 |

## Next

- Step 3: decision matrix (Traditional SPA, Islands, Client-side micro frontends) over these ranks.
- Step 4: write the rendering ADR as `docs/adr/0011-rendering-architecture.md` (this repo's numbering, not `002-`).
