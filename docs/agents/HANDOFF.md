# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-25, topic pages can build from a Learning release (branch `feat/learning-release-loader`)._

## Now

- 2026-12-25, plan-review fixes (same branch): CI has a `learning-release` job that fetches the release once (retries network errors, timeouts and 408/429/5xx) and hands the same file to `verify`, `vitals` and `deploy`; the API rebuilds with `workflow_dispatch` (input `learning`) instead of `repository_dispatch`, so its token needs only Actions write. Builds switch to releases with their own variable `LEARNING_USE_RELEASE`. `pnpm consistency` passes.
- 2026-12-25, branch `feat/learning-release-loader` (worktree `~/learning/frontend-architecture-lab`, not pushed: a push to `develop` deploys stage): ADR-0011. `site/` builds topic pages from the `architecture` Learning release when `LEARNING_RELEASE_FILE` is set; CI `deploy` fetches it (`site/scripts/fetch-learning-release.mjs`, sha256 ETag check) when the environment has the variable `LEARNING_API_URL`, and the API's rebuild redeploys the environment. A release made by the API importer from today's files gives a byte-identical export. Shared: CONVENTIONS "Learning releases" section, TRACKER shared index line, one `ci.yml` header comment in all three repos, and a `ci job names` consistency exception (LAB has no `learning-code-report` job).
- 2026-12-23: `pnpm` 12.30.1 (`allowBuilds` and `pmOnFail: ignore` in `pnpm-workspace.yaml`), `vite`, `wrangler`, `@types/*` match DSA, `vitals` asserts on `median`. `check-consistency.mjs` reads versions from the `catalog:` block only. `pnpm consistency` passes. Dependabot alerts are on. `.gitlab-ci.yml` uses Corepack and has not been run with `pnpm` 12.
- Guardrails phase 1 (2026-12-22, on `develop`): `consistency` CI job, non-blocking, in all three repos and `.gitlab-ci.yml`.
- `develop` has the Next.js docs site at `/lab/` from `site/` (PR #16, ADR-0010), deployed to stage by CI. `main` does not have it yet.
- PR #17 (Dependabot minor/patch) was trimmed to the repo-only bumps (`@testing-library/user-event` 14.6.15, `typescript-eslint` ^8.76.0). The shared-tool bumps (`@lhci/cli` 0.18.0, `@types/node` ^26.6.12, `@types/react` ^19.3.4, `jsdom` ^31.3.0) were dropped; they are to be done in all three repos together.
- `scripts/check-consistency.mjs`: resolves `catalog:` in the UI dependency check (PR #16 made it read the literal `catalog:`), scans `site/package.json`, and compares the brand icons as bytes (`shared/brand/` here, `playground/public/` in JS and DSA). CONVENTIONS line synced from the siblings. Result: `check-consistency: ok` across all three repos. Tested by changing one icon byte (caught) and one catalog version (caught).
- Site evidence unchanged (ADR-0010): `/lab/` LCP ~765 ms, topic page ~914 ms, all Lighthouse categories 1.00.

## Next

1. Merge PR #19 (docs site to production), then release the toolchain changes in a second PR.
2. Shared-tool bumps in all three repos together, DSA first (CONVENTIONS): `@lhci/cli` 0.18.0, `jsdom` ^31.3.0. Update the CONVENTIONS table, then `pnpm consistency`.
3. Remove the walkthrough from `apps/react-app` (ADR-0008 is superseded).
4. Hold Dependabot #12 (TypeScript 7): it breaks dependency-cruiser in `site/`. Triage #10 eslint 10, #11 globals 17, #13 `@cloudflare/vite-plugin` 2 one at a time with CI.
5. Then the curriculum plan: **You:** ARD sliders and the riskstorming session. Agent: `start-topic` for Pragmatic software architecture, C4 L3 for `site/` and `apps/web`, then DOM depth with `perf-audit`.

## Waiting on the user

- Learning switch-over: review and merge `feat/learning-release-loader` after the `rohan-fullstack-lab` Learning API is deployed, the import is applied and release 1 is published; then set `LEARNING_API_URL` and `LEARNING_USE_RELEASE=true` in the stage and production GitHub Environments and run CI by hand.
- Merge order: the three `feat/learning-release-loader` branches together. Until `~/work/js-fundamentals` and `~/work/data-structure-and-algorithm` have them, local `pnpm check` (so pre-push) fails on the new sibling ADR links; CI is unaffected.
- Merge PR #19 after checking stage.
- `rohan-fullstack-lab`: list `/lab/sitemap.xml` in root `robots.txt`; re-export the broken large icons (ADR-0009).

## Assumptions made

- While switched to releases, the Tracker doc page and "source" links still read `docs/`; practice-step evidence is not shown yet. Removing the old files is the plan's last step.
- The site is not a lab: it has no `lab` manifest, lives outside `apps/`, and `docs`/`404` are reserved lab folder names.
- Roadmap modules 2-8 have only the overview-table row, so their pages show that row plus the note, if one exists.
- The site build fails if a TRACKER row has no slug in `topics.ts`, so a new row cannot silently drop out of the nav.
- About 150 KiB of JS is accepted for client navigation and the scrollspy; budgets still pass with wide margins (ADR-0010 says what would change this).
- The brand-icon check uses the file names in LAB `shared/brand/` as the list; the playgrounds' extra `public/_headers` is not compared.

## Suggested commit

`docs: update the toolchain table and handoff`
