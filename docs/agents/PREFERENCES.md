# Standing answers

Answers to questions that have already been asked or decided. Agents: check here before asking anything; append a line whenever the user answers a new question. If an answer changes, edit the line in place (git keeps history).

## People and places

- Owner: Rohan Kumar, GitHub `RohanGau`, domain `rohangautam.dev`.
- Repos live side by side in `~/work`: `rohan-fullstack-lab` (production), `js-fundamentals` (pure JS/TS, served at `/js/`), `data-structure-and-algorithm` (DSA, served at `/dsa/`), `frontend-architecture-lab` (this).
- Curriculum master copy is the Google Doc _Frontend Architecture: Learning Roadmap & Practice Tracker_; `docs/curriculum/roadmap.txt` is a snapshot. Treat the snapshot as current unless the user says they changed the doc.

## Toolchain

- Node 24 locally, pnpm 10.14.0 (`packageManager` field), ESM, TypeScript strict.
- Tests: Vitest (TS), Playwright (browser), `unittest` (Python, `python/` only).
- Formatting: Prettier with the repo `.prettierrc`; nothing else.
- Diagrams: Mermaid (C4 syntax for architecture, `sequenceDiagram` for flows). No image exports in git.
- Boundary enforcement in this repo: dependency-cruiser, with `typescript@6` as its parser (it does not support TS 7.0). (`rohan-fullstack-lab/apps/admin-panel` uses eslint-plugin-boundaries, per TRACKER.)

## Where things go

- Topic location: whatever `docs/TRACKER.md` says. Production-improving work goes to a branch in `rohan-fullstack-lab`; new runtimes, Docker services and throwaway PoCs go to `apps/<slug>` here.
- Learning notes always live here in `docs/topics/<slug>.md`, even when the code is in another repo.
- ADR numbering: this repo's own sequence (`docs/adr/NNNN-title.md`). When the curriculum names a file like `docs/adr/003-designing-for-change.md`, use the next number here instead.
- Files the curriculum asks for (`RISKSTORMING.md`, `ARD.md`, `COMPLEXITY_AUDIT.md`): put them in `docs/` here unless they are about one production module, then in that repo's `docs/`.
- Deploys: each app is a Cloudflare Worker at `rohangautam.dev/lab/<app>/` (stage `stage.rohangautam.dev/lab/<app>/`) via its own zone route; never via a subdomain or the production edge-router (ADR-0004).
- Cloudflare deploys: **automatic from GitHub Actions** (ADR-0006). Push to `develop` deploys stage, merge to `main` (via pull request) deploys production; both run the gated `pnpm lab:deploy`. Token lives only in GitHub Environments `stage`/`production`. Local `pnpm lab:deploy` with `wrangler login` is for hotfixes. Agents verify live URLs with curl after each deploy.
- Branch protection: `main` needs a PR + green `verify`, admins included; `develop` blocks force-push and deletion only.
- `/lab` behaviour (2026-12-21, ADR-0010): `/lab/` is a documentation site built with Next.js (static export) in `site/` at the repo root, not under `apps/`. Layout: left = full topic tree (modules, special topics, docs, decisions, labs), middle = content, right = "On this page" headings. It replaces `apps/lab-hub`; PR #15 (walkthrough SPA in the hub) is closed unmerged. Each `apps/<dir>` stays an independent experiment at `/lab/<dir>/`; live labs (opt in with a `lab` manifest) are listed on the site.
- Same-origin risk of `/lab/*` (labs can read `/admin` storage, including its refresh token) is **accepted** by the owner; hardening admin token storage is a separate, later task. Do not re-raise it as a blocker.

## Ways of working

- Cross-repo consistency: `pnpm consistency` in `frontend-architecture-lab` (`scripts/check-consistency.mjs`) diffs shared files across js-fundamentals, data-structure-and-algorithm and frontend-architecture-lab. Chosen 2026-12-20 as the smallest option: LAB already has the most tooling and there is no shared repo. Not in `verify`/CI (CI checks out one repo). `scripts/check-agents.mjs` is identical everywhere; repo-specific checks go in `scripts/check-agents.local.mjs`.
- Dependabot group PRs (2026-12-22, PR #17): trim them to the bumps used only in this repo and merge; drop bumps to tools shared with the sibling repos (`pnpm consistency` flags them) and do those in all three repos together.
- Learning mode is **pair**: agents do setup, automation, measurement scripts and the write-up; steps that need a human to observe (DevTools recordings, riskstorming) get prepared and handed over with a "**You:**" line.
- Commits: conventional commits (`docs:`, `feat(<slug>):`, `fix(<slug>):`, `chore:`). Agents suggest the message; the user commits and pushes to `develop` and `main`.
- Quality gates: husky hooks (pre-commit, commit-msg, pre-push) and CI on **both** GitHub Actions and GitLab CI, kept identical (ADR-0003). New apps name their scripts `typecheck`, `lint`, `test`, `build`.
- Web Vitals: every lab and `/lab/` must meet Core Web Vitals. Blocking Lighthouse budgets in CI via `pnpm vitals` (ADR-0007); lab CSPs allow the Cloudflare beacon for field data.
- Branches: `develop` is the working branch, `main` mirrors it. Topic work in other repos uses `topic/<slug>` branches.
- Explanations: lead with the trade-off and the number, keep it short; the user reads like a staff engineer.
