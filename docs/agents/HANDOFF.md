# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-22, PR #16 (docs site) merged to `develop`; Dependabot #17 trimmed; `pnpm consistency` green again._

## Now

- Guardrails phase 1 (2026-12-22, branch `chore/agent-guardrails-p1`, uncommitted): `check-consistency.mjs` now runs in CI: identical non-blocking `consistency` job in all three `ci.yml` (siblings at `develop`) and in `.gitlab-ci.yml`; it also compares that job's steps. Shared `check-agents.mjs` ignores links inside inline code. Until the three branches merge, the job reports the drift between them.
- `develop` has the Next.js docs site at `/lab/` from `site/` (PR #16, ADR-0010), deployed to stage by CI. `main` does not have it yet.
- PR #17 (Dependabot minor/patch) was trimmed to the repo-only bumps (`@testing-library/user-event` 14.6.15, `typescript-eslint` ^8.76.0). The shared-tool bumps (`@lhci/cli` 0.18.0, `@types/node` ^26.6.12, `@types/react` ^19.3.4, `jsdom` ^31.3.0) were dropped; they are to be done in all three repos together.
- `scripts/check-consistency.mjs`: resolves `catalog:` in the UI dependency check (PR #16 made it read the literal `catalog:`), scans `site/package.json`, and compares the brand icons as bytes (`shared/brand/` here, `playground/public/` in JS and DSA). CONVENTIONS line synced from the siblings. Result: `check-consistency: ok` across all three repos. Tested by changing one icon byte (caught) and one catalog version (caught).
- Site evidence unchanged (ADR-0010): `/lab/` LCP ~765 ms, topic page ~914 ms, all Lighthouse categories 1.00.

## Next

1. Open the PR `develop` → `main` to ship the docs site to production, once stage looks right (`https://stage.rohangautam.dev/lab/`, also on a real phone).
2. Shared-tool bumps in all three repos together, DSA first (CONVENTIONS): `@lhci/cli` 0.18.0, `@types/node` ^26.6.12, `@types/react` ^19.3.4, `jsdom` ^31.3.0. Update the CONVENTIONS table, then `pnpm consistency`.
3. Remove the walkthrough from `apps/react-app` (ADR-0008 is superseded).
4. Hold Dependabot #12 (TypeScript 7): it breaks dependency-cruiser in `site/`. Triage the rest (#5-#8 GitHub Actions majors, #10 eslint 10, #11 globals 17, #13 `@cloudflare/vite-plugin` 2) one PR at a time with CI.
5. Then the curriculum plan: **You:** ARD sliders and the riskstorming session. Agent: `start-topic` for Pragmatic software architecture, C4 L3 for `site/` and `apps/web`, then DOM depth with `perf-audit`.

## Waiting on the user

- Approve `develop` → `main` (production deploy).
- `rohan-fullstack-lab`: list `/lab/sitemap.xml` in root `robots.txt`; re-export the broken large icons (ADR-0009).

## Assumptions made

- The site is not a lab: it has no `lab` manifest, lives outside `apps/`, and `docs`/`404` are reserved lab folder names.
- Roadmap modules 2-8 have only the overview-table row, so their pages show that row plus the note, if one exists.
- The site build fails if a TRACKER row has no slug in `topics.ts`, so a new row cannot silently drop out of the nav.
- About 150 KiB of JS is accepted for client navigation and the scrollspy; budgets still pass with wide margins (ADR-0010 says what would change this).
- The brand-icon check uses the file names in LAB `shared/brand/` as the list; the playgrounds' extra `public/_headers` is not compared.

## Suggested commit

`fix(consistency): resolve catalog: in UI deps, check site/ and brand icons`
