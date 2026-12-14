# Handoff

Rolling state of the work. **Overwrite** the sections below at the end of every session (skill: `save-context`); git history keeps the old versions. Keep it under 60 lines.

_Last updated: 2026-12-14, CI deploy by branch + branch protection script (ADR-0006), awaiting secrets._

## Now

- `apps/react-app` is **live** at `https://rohangautam.dev/lab/react-app/` (Worker `react-app`) and `https://stage.rohangautam.dev/lab/react-app/` (`react-app-stage`).
- New, uncommitted: `apps/lab-hub` Worker on routes `/lab` and `/lab/*` (308 `/lab` to `/lab/`, index at `/lab/`, 404 for unclaimed paths). App list comes from the `LAB_APPS` var.
- New: `lab` manifest in `apps/react-app/package.json`; `scripts/check-labs.mjs` (in `pnpm check` and lint-staged); `pnpm lab:deploy --stage|--prod [--dry-run]` deploys only apps whose typecheck, lint, test and build pass, then the hub listing them.
- Verified: `pnpm verify` passes; hub tests 5/5; `wrangler dev` curl gave 308, 200 with list, 404; `check-labs` catches a wrong `base`, `workers_dev = true` and a `react-app*` route; `pnpm lab:deploy --stage --dry-run` and `--prod --dry-run` both pass (react-app built as `react-app-stage` for stage).
- Review fixes: `lab:deploy` pins `CLOUDFLARE_ENV` (a stale shell value can no longer send `--prod` to stage) and rejects unknown flags; `check-labs` reads `base_path` only from `[assets]` and fails any non-manifest app claiming a `/lab` route.
- Monorepo hygiene: pnpm `catalog:` for shared dev tools, root `tsconfig.base.json`, `.nvmrc` (CI reads it), root `engines`, hub types from `wrangler types`. `pnpm verify` and frozen install pass.
- CI `deploy` job (after `verify`): `develop` → `lab:deploy --stage`, `main` → `--prod`, via GitHub Environments. `scripts/setup-github.sh` creates them and protects `main`/`develop`. actionlint passes. Not active until secrets are set.
- Topics in progress: _Pragmatic software architecture_ and _C4_ (no topic notes yet).

## Next

1. After the user deploys the hub: curl both hosts for `/lab` (308), `/lab/` (200, lists React app), `/lab/react-app/` (200, still the app), `/lab/nope` (404 from hub), `/labs` (still `apps/web`). Record in TRACKER and mark lab-hub live.
2. Run `start-topic` for **Pragmatic software architecture** (drivers and quality attributes for `rohan-fullstack-lab/apps/web`; ADR-0004/0005 are ready examples).
3. Then **C4** L3 for `apps/web`, then **How deep is your DOM?** with `perf-audit`.
4. Later: `Caddyfile.local` `/lab` route (topic branch in `rohan-fullstack-lab`); harden admin token storage (ADR-0004).

## Waiting on the user (production side, not for agents)

- Done 2026-12-14: `setup-github.sh` applied (Environments `stage`→develop, `production`→main; `main` PR + `verify`; `develop` no force/delete); `CLOUDFLARE_ACCOUNT_ID` set in both.
- **You:** create a Cloudflare API token (Account → Workers Scripts: Edit; Zone `rohangautam.dev` → Workers Routes: Edit), then `gh secret set CLOUDFLARE_API_TOKEN --env stage` and `--env production`.
- Then a push to `develop` deploys stage; open a PR `develop` → `main` to deploy production (also catches `main` up).
- Amend the labs row in `rohan-fullstack-lab/docs/adr/0002` to point at ADR-0004/0005/0006.

## Assumptions made

- Hub routes are two exact patterns (`/lab`, `/lab/*`), not `/lab*`, so `/labs` stays with `apps/web`.
- Index lists apps deployed in the last `lab:deploy` run; a skipped app stays live at its URL but leaves the index.
- Hub has no CSS/JS (CSP `default-src 'none'`); styling can come later.
- GitLab CI left unchanged; nothing deploys from CI.

## Suggested commit

`ci(deploy): deploy labs from GitHub Actions by branch and protect main`
