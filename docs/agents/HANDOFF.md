# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: agent-context setup session._

## Now

- Repo scaffolded and pushed (`6edee49` on `develop` and `main`): README, ADR-0001, TRACKER, `architecture.mmd` (C4 L1-L2).
- Agent context added: `AGENTS.md`, `CLAUDE.md`, `docs/agents/`, `.agents/skills/` (7 skills), `docs/curriculum/roadmap.txt`, `scripts/check-agents.mjs`, ADR-0002.
- Topics in progress: _Pragmatic software architecture_ and _Visualizing frontend architecture (C4)_ (L1-L2 drafted, no topic notes yet).

## Next

1. Run `start-topic` for **Pragmatic software architecture**: write architectural drivers and quality attributes for `rohan-fullstack-lab/apps/web` in its topic note.
2. Then **C4**: add an L3 component diagram for `apps/web` next to `docs/architecture.mmd`.
3. Then **How deep is your DOM?** on `rohan-fullstack-lab/apps/web` with the `perf-audit` skill (first topic with numbers).

## Waiting on the user (production side, not for agents)

- `rohan-fullstack-lab`: uncommitted work on `develop` (edge-router Worker, ADR-0002/0003, `Caddyfile.local`, README). Needs a feature branch and PR.
- Edge-router stage cutover (Cloudflare dashboard steps in `apps/edge-router/README.md` there).
- Expose a JSON OpenAPI route (`/api-docs.json`) before any lab needs typed API calls.

## Assumptions made

- Skills live in `.agents/skills/`; `.claude/skills` is a symlink so Claude Code sees the same files (ADR-0002).
- The roadmap snapshot is the user's own document; the Google Doc stays the master copy.

## Suggested commit

`docs: add agent context (AGENTS.md, skills, handoff memory)`
