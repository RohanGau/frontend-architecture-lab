# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-08, hooks and CI._

## Now

- Repo scaffolded and pushed (`6edee49` on `develop` and `main`): README, ADR-0001, TRACKER, `architecture.mmd` (C4 L1-L2).
- Agent context committed and pushed (`42b147c` on `develop` and `main`): `AGENTS.md`, `docs/agents/`, 7 skills, roadmap snapshot, ADR-0002.
- `apps/react-app` exists (commit `2a4af8f`).
- Uncommitted: husky hooks (`.husky/`, `lint-staged.config.mjs`, `scripts/run-affected.mjs`, `scripts/check-commit-msg.mjs`), CI (`.github/workflows/ci.yml`, `.gitlab-ci.yml`), root scripts `typecheck`/`lint`/`build`/`verify`, ADR-0003.
- `rohan-fullstack-lab` `develop` has edge-router, ADR-0002/0003, Caddy proxy, README and `/api-docs.json` committed locally (4 commits, not pushed).
- Topics in progress: _Pragmatic software architecture_ and _Visualizing frontend architecture (C4)_ (L1-L2 drafted, no topic notes yet).

## Next

1. Run `start-topic` for **Pragmatic software architecture**: write architectural drivers and quality attributes for `rohan-fullstack-lab/apps/web` in its topic note.
2. Then **C4**: add an L3 component diagram for `apps/web` next to `docs/architecture.mmd`.
3. Then **How deep is your DOM?** on `rohan-fullstack-lab/apps/web` with the `perf-audit` skill (first topic with numbers).

## Waiting on the user (production side, not for agents)

- `rohan-fullstack-lab`: push the 4 local `develop` commits (`git push -u origin develop`); pushing deploys stage.
- Edge-router stage cutover (Cloudflare dashboard steps in `apps/edge-router/README.md` there).

## Assumptions made

- Skills live in `.agents/skills/`; `.claude/skills` is a symlink so Claude Code sees the same files (ADR-0002).
- The roadmap snapshot is the user's own document; the Google Doc stays the master copy.
- "Action for gitlab" was read as: CI on both GitHub Actions and GitLab CI (remote is GitHub; one extra file is cheap to drop).
- No GitLab remote is configured here; `.gitlab-ci.yml` is untested on a runner.

## Suggested commit

`chore: add husky hooks and GitHub/GitLab CI (ADR-0003)`
