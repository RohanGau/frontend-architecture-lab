# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-20, WS7 cross-repo docs, skills parity and consistency check._

## Now

- WS7: added `pnpm consistency` (`scripts/check-consistency.mjs`): diffs the shared files of the three repos, exits 1 on drift, not in `verify`/CI. TRACKER has a shared Decisions index; AGENTS.md follows the shared skeleton (Quality gates split out of Commands); `check-agents.mjs` is identical everywhere, LAB-only checks in `check-agents.local.mjs`.
- WS1 alignment: Prettier ^3.10.3, Wrangler ^4.173.1 (catalog), Vite ^8.4.2, lhci pinned 0.17.0; `vitals` is now its own CI job and `deploy` needs [verify, vitals] with timeouts 10/15/10; shared ignore bases; [docs/CONVENTIONS.md](../CONVENTIONS.md). `pre-push` stays affected-only (ADR-0003), listed as an exception. `.gitlab-ci.yml` now has the same split: `vitals` is its own job beside `verify`.
- Live: `rohangautam.dev/lab/` (hub) and `/lab/react-app/`, plus stage. CI deploys by branch (ADR-0006). The landing page redesign is committed (`0c24c76`).
- New, uncommitted: `pnpm vitals` (Lighthouse CI, `lighthouserc.cjs`). Serves the hub and every app with a `lab` manifest from their builds via `wrangler dev` (`scripts/vitals-serve.mjs`, `scripts/vitals-targets.cjs`), mobile, median of 3.
- Blocking: LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms, performance ≥ 0.9, accessibility ≥ 0.95. Runs as its own `vitals` job on GitHub and GitLab (Chromium installed on GitLab); reports in ignored `reports/vitals/`.
- Result: hub LCP 644 ms, a11y 1.00, SEO 0.91; react-app LCP 763 ms, all categories 1.00. Before/after table in ADR-0007.
- react-app: inline favicon (fixes a `/favicon.ico` 404 console error) and CSP now allows the Cloudflare beacon, so field LCP/INP/CLS get reported.
- Sibling repo `data-structure-and-algorithm` is live at `/dsa/`.

- Gap pass (2026-12-20): `pnpm verify` green. Added ADR-0007 to TRACKER; `check-agents` now fails if an ADR is missing from TRACKER. Drafted [ARD.md](../ARD.md) (drivers, ASRs, sliders) and [RISKSTORMING.md](../RISKSTORMING.md) (10 pre-filled risks); both rows now `in progress`. architecture.mmd gained `/dsa/` and the CI deployer. Tests: lab-hub +4 (headers, HEAD, landmarks, parseAdr), react-app +2 (landmark, keyboard).
- WS6: topic notes in `docs/topics/` for the four `in progress` rows (evidence recorded, user steps left blank); `scripts/smoke.mjs` + `pnpm smoke` + CI step after `lab:deploy` (URLs from lab manifests; GitLab does not deploy, so not mirrored); axe tests in react-app and lab-hub (`vitest-axe`, `axe-core`, `jsdom` in the catalog; color-contrast left to Lighthouse); dependency-cruiser in `apps/lab-hub` (`lint:deps` inside `lint`); `check-agents` fails a `done` TRACKER row without an existing link; AGENTS says "one of four"; TRACKER lists sibling repos; hub links `/js/`.
- Shared shadcn/ui library (docs/CONVENTIONS.md, "UI library"): UI files are copied in and kept byte-identical; `pnpm consistency` in frontend-architecture-lab checks them. Add a component in one repo, then copy it to the other two.

## Next

1. After the user pushes `develop`: check the GitHub `verify` run passes the "Web Vitals budgets" step (about 1 min); check the GitLab pipeline if mirrored. Then curl `https://stage.rohangautam.dev/lab/react-app/` and confirm the CSP includes `cloudflareinsights`.
2. PR `develop` → `main`.
3. **You:** confirm the ARD slider order, run the riskstorming session on RISKSTORMING.md, then do the decision matrix and ADR-0008 (rendering). Details in each topic note under "Waiting on the user".
4. Gaps left: production-repo tracker rows (core 1-7) all `todo` with no branches; dependency-cruiser only covers lab-hub (react-app has no `src/modules/`); first CI run of the smoke step is untested on GitHub (the script was run locally against prod).
5. Run `start-topic` for **Pragmatic software architecture**; then **C4** L3 for `apps/web`; then **How deep is your DOM?** with `perf-audit`.

## Waiting on the user (production side, not for agents)

- Commit and push this change (suggested message below).
- `rohan-fullstack-lab`: merge PR #69.
- Amend the labs row in `rohan-fullstack-lab/docs/adr/0002` to point at ADR-0004 to 0007 and add `/dsa/*`.
- After a week of traffic: read field Web Vitals in Cloudflare Web Analytics for `/lab/*`.

## Assumptions made

- Budgets are blocking, not warn-only like production; TBT stands in for INP in the lab run.
- `pnpm vitals` is not in git hooks (needs Chrome, about 50 s); CI is the gate.
- Each server gets inspector port = HTTP port + 1000 so `wrangler dev` instances do not collide on 9229.
- Hub SEO 0.91 is accepted: `/robots.txt` is owned by the domain root, not the hub.

## Suggested commit

`feat: topic notes, post-deploy smoke test, axe tests, dependency-cruiser, done-row check`
