# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-08, labs moved to `/lab/<app>/` (ADR-0004)._

## Now

- Pushed: scaffold, agent context, `apps/react-app` (`2a4af8f`), husky hooks + GitHub/GitLab CI (`44b64f7`, ADR-0003).
- Committed locally, not pushed (`5ae75b5`): ADR-0004 (labs at `rohangautam.dev/lab/<app>/`, each Worker claims its own zone route, same-origin risk accepted); `apps/react-app` mounted at `/lab/react-app/` (`vite.config.ts` base, `wrangler.toml` routes + `assets.base_path`, `_headers`); docs updated (README, AGENTS rule 5, PREFERENCES, TRACKER, `architecture.mmd`).
- Verified locally in the Workers runtime (`vite preview`): `/lab/react-app/` 200, `/lab/react-app` 307 to slash, assets 200 with immutable cache, deep routes fall back to the SPA, `/` 404. `wrangler deploy --dry-run` shows the route.
- Not live yet (checked 2026-12-08): `stage.rohangautam.dev/lab/react-app/` is answered by `apps/web` (308 then 404); no Worker route exists. Local wrangler auth has expired.
- `rohan-fullstack-lab` `develop` is in sync with origin.
- Topics in progress: _Pragmatic software architecture_ and _Visualizing frontend architecture (C4)_ (L1-L2 drafted, no topic notes yet).

## Next

1. **You:** `pnpm --filter react-app deploy:stage`, open `https://stage.rohangautam.dev/lab/react-app/`, then `deploy:prod`.
2. **You (production repo):** amend the `frontend-architecture-lab` row in `rohan-fullstack-lab/docs/adr/0002` to point at this repo's ADR-0004.
3. Run `start-topic` for **Pragmatic software architecture** (drivers for `rohan-fullstack-lab/apps/web`), then C4 L3, then DOM depth.
4. Later: `Caddyfile.local` in `rohan-fullstack-lab` routing `/lab/react-app*` to `localhost:5175` (on a `topic/` branch), a `rohangautam.dev/lab` index page, and hardening admin token storage (risk accepted in ADR-0004).

- Uncommitted on top of `5ae75b5`: two exact routes per env (`/lab/react-app` + `/lab/react-app/*`) and `workers_dev = false`, after a second-agent review.

## Waiting on the user (production side, not for agents)

- Edge-router stage cutover (Cloudflare dashboard steps in `apps/edge-router/README.md` there).

## Assumptions made

- Labs use per-app zone routes, not a `lab-router` Worker: no extra hop, no production change per lab (ADR-0004). URL segment = app folder name.
- "Action for gitlab" was read as CI on both GitHub Actions and GitLab CI; `.gitlab-ci.yml` is untested on a runner.

## Suggested commit

`fix(react-app): use exact lab routes and disable workers.dev`
