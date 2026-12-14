# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-15, `/lab/` redesigned as the system design practice landing page._

## Now

- Live: `rohangautam.dev/lab/` (hub) and `/lab/react-app/`, plus stage. CI deploys by branch (ADR-0006); `main` and `develop` protected.
- New, uncommitted: `/lab/` landing page in `apps/lab-hub`. Order: live labs, how a lab works, curriculum (from `docs/TRACKER.md`, with "Now"), decisions (from `docs/adr`), references (repo docs, `/`, `/dsa/`, sibling repos).
- Built at deploy time by `apps/lab-hub/scripts/gen-docs.mjs` into a git-ignored `docs.gen.ts`; modules `catalog`, `docs`, `page`. No JS; inline CSS allowed by SHA-256 in the CSP; Cloudflare analytics beacon allowed.
- Verified: `pnpm verify` green (hub tests 9/9); `wrangler dev` plus Chromium at 1280 px light/dark and 390 px: 0 console errors, the live lab is on the first mobile screen, 404 page and skip link work. Page 18.5 KB, Worker 7.6 KB gzip.
- Sibling repo `data-structure-and-algorithm` is live at `/dsa/` (its ADR-0002).

## Next

1. After the user pushes `develop`: curl `https://stage.rohangautam.dev/lab/` (200, one CSP with `sha256-`), open it in Chromium, check 0 CSP errors; then PR to `main`.
2. Run `start-topic` for **Pragmatic software architecture** (drivers and quality attributes for `rohan-fullstack-lab/apps/web`). Its note will show as a link on `/lab/` once TRACKER links it.
3. Then **C4** L3 for `apps/web`, then **How deep is your DOM?** with `perf-audit`.

## Waiting on the user (production side, not for agents)

- Commit and push this change (suggested message below); merging to `main` publishes it.
- `rohan-fullstack-lab`: merge PR #69 (`develop` → `main`, `ci-gate` green; the API redeploys).
- Amend the labs row in `rohan-fullstack-lab/docs/adr/0002` to point at ADR-0004/0005/0006 and add `/dsa/*`.

## Assumptions made

- `/lab/` reads TRACKER and ADRs at build time, not at request time from GitHub: no runtime dependency, and docs ship with the code that matches them.
- An unknown TRACKER status fails the hub build, so a typo cannot hide a topic.
- Reference links point to GitHub `main`, so a doc added on `develop` 404s on stage until it reaches `main`.
- `react-app` CSP may still block the Cloudflare beacon; not changed here.

## Suggested commit

`feat(lab-hub): system design landing page with labs, curriculum and decisions`
