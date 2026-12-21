# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-21, `/lab/` rebuilt as a Next.js docs site in `site/` (ADR-0010), committed on `feat/lab-docs-site`, PR open to `develop`._

## Now

- Branch `feat/lab-docs-site` (from develop `9682f45`), committed and pushed, PR open to `develop`. `pnpm verify`, `pnpm vitals` and `lab-deploy --stage --dry-run` are green.
- `site/` (package `lab-site`, Next 16 static export, `basePath: '/lab'`) replaces `apps/lab-hub`. Layout: topic tree left (Start, Core modules, Special topics, Architecture docs, Decisions, Labs), content middle, "On this page" right. 46 static pages are built from `docs/` at build time: the roadmap section plus the note for each of the 25 topics, 6 docs and the ADRs. Modules: `content`, `docs-ui`, `seo` (dependency-cruiser: 49 modules, no violations).
- Serving: an assets-only Worker keeps the name `lab-hub` and its routes `/lab`, `/lab/*`. `scripts/export.mjs` writes `dist/lab/`, a per-page CSP meta with sha256 hashes for Next's inline scripts, and `_headers`. Chrome via CDP at 1440, 1100 and 390 px showed no CSP violations or console errors.
- Evidence (Lighthouse mobile, local `wrangler dev`, median of 3): `/lab/` LCP ~765 ms, TBT ~14 ms; topic page LCP ~914 ms; all categories 1.00. About 150 KiB of JS per first load. The old JS-free hub had LCP 644 ms. The table is in ADR-0010.
- Root tooling switched to `site/`: `lab-apps` (`SITE`, reserved lab names `docs` and `404`), `check-labs`, `lab-deploy` (builds the site last with `LAB_APPS`), `vitals-*`, `smoke` (+`/lab/docs/tracker/`), `run-affected`, `lint-staged`, CI step names. Shared dev tools moved to the `catalog:` (react-app and site use the same versions).
- Docs: ADR-0010 is new. Notes added to 0004, 0005, 0008 (superseded) and 0009. Also updated: TRACKER, README, AGENTS, PREFERENCES, GLOSSARY, architecture.mmd, RISKSTORMING, the react-app README, the start-topic skill (slugs live in `site/src/modules/content/topics.ts`) and the logs of the c4 and riskstorming notes. The rendering ADR planned in ARD is renumbered 0008 → 0011.

## Next

1. **You:** review locally with `pnpm --filter lab-site dev` (http://localhost:5180/lab/) or on the PR, then merge it into `develop`. Merging deploys stage (ADR-0006).
2. After the stage deploy: CI smoke covers `/lab/`, `/lab/docs/tracker/` and every lab. Also open `stage.rohangautam.dev/lab/` on a real phone.
3. Remove the walkthrough from `apps/react-app` (ADR-0008 is superseded). The react-app README says so; its tests and code still ship.
4. Dependabot PR #12 (TypeScript 7) breaks dependency-cruiser in `site/` (TS parser). Hold it until depcruise supports TS 7.
5. Then follow the plan as before: **You:** ARD sliders and the riskstorming session. Agent: `start-topic` for Pragmatic software architecture, C4 L3 for `site/` and `apps/web`, then DOM depth with `perf-audit`.

## Waiting on the user

- Merge the `feat/lab-docs-site` PR into `develop` once CI is green. PR #15 (walkthrough SPA in lab-hub) was closed as superseded on 2026-12-21.
- `rohan-fullstack-lab`: list `/lab/sitemap.xml` in root `robots.txt`; re-export the broken large icons (ADR-0009).

## Assumptions made

- The site is not a lab: it has no `lab` manifest, lives outside `apps/`, and `docs`/`404` are reserved lab folder names.
- Roadmap modules 2-8 have only the overview-table row, so their pages show that row plus the note, if one exists.
- The site build fails if a TRACKER row has no slug in `topics.ts`, so a new row cannot silently drop out of the nav.
- About 150 KiB of JS is accepted for client navigation and the scrollspy; budgets still pass with wide margins (ADR-0010 says what would change this).
- `site/dist` now holds a stage build (from the dry run); `pnpm build` rebuilds production.

## Suggested commit

`feat(site): Next.js docs site at /lab/ replaces lab-hub (ADR-0010)`
