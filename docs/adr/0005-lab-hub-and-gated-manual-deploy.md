---
status: accepted, deploy trigger amended by 0006, hub shape amended by 0010
---

# A lab hub owns /lab, and only apps that pass their checks get published

> Amended by [ADR-0010](0010-walkthrough-lives-in-the-lab-hub.md): the hub is no longer "no framework, no assets". `/lab/` is the walkthrough of every app, a small React SPA served from Worker assets, with a CSP of `script-src 'self'` and `style-src 'self'`; the manifest, routes and gated deploy below are unchanged.
>
> Amended by [ADR-0006](0006-deploy-from-ci-by-branch.md): `lab:deploy` now runs from CI on push to `develop` (stage) and `main` (production). The manual run stays for hotfixes.

Follows ADR-0004. Drivers: `/lab` itself must be a real page listing the labs; any new `apps/<app>` must appear there without a change in `rohan-fullstack-lab`; an app is published only after its checks and build pass; deploys stay in the owner's hands (decided 2026-12-14).

- **Manifest:** an app opts in with a `"lab": { "title", "topic"? }` field in its `package.json`. The folder name is the URL segment. Apps without the field are never deployed by the hub flow.
- **Hub:** `apps/lab-hub` is a small Worker (no framework, no assets) on routes `rohangautam.dev/lab` and `rohangautam.dev/lab/*` (stage: same on `stage.`). `/lab` redirects to `/lab/`, `/lab/` lists the published apps, any other unclaimed `/lab/...` path gets the hub's 404. Lab apps' routes are more specific, so their traffic never reaches the hub.
- **Guardrail:** `scripts/check-labs.mjs` runs in `pnpm check` (hooks and CI). For each manifest app it checks Vite `base`, `assets.base_path`, exactly two routes per environment, `workers_dev = false`, `_headers` paths and the required scripts.
- **Gated deploy:** `pnpm lab:deploy --stage|--prod [--dry-run]` runs `check-labs`, then for each app `typecheck`, `lint`, `test`, build, and deploys it only if all pass. The hub deploys last with `LAB_APPS` set to the apps that deployed in that run. A failing app is skipped and keeps its last version.

## Considered Options

- **Hub Worker plus per-app routes (chosen)**: the hub sits beside the apps, not in front, so a broken hub only breaks `/lab/` itself.
- **`lab-router` Worker in front of every app**: rejected; one more hop and a single point of failure for every lab.
- **One Worker serving every app's `dist/`**: rejected; one bad build blocks all labs, and SSR apps cannot join.
- **Deploy from CI on merge to `develop`/`main`**: rejected by the owner in favour of a manual run; it also needs a Cloudflare token stored as a CI secret.
- **Static list committed in the hub**: rejected; it drifts from what is actually deployed.

## Consequences

- The hub lists the apps deployed in the last run, not everything ever deployed. A skipped app is still live at its URL but drops off the index until it passes again.
- `lab:deploy` always deploys every manifest app; per-app scripts (`pnpm --filter <app> deploy:stage`) still work for a single app but do not update the index.
- `/lab/<anything>` that no app claims now returns the hub's 404 instead of `apps/web`'s.
- **Removing a lab** is manual: delete `apps/<app>`, run `pnpm lab:deploy` so the index drops it, then `wrangler delete --name <app>` and `wrangler delete --name <app>-stage` to remove the Workers and their routes. Until then the old URL keeps serving.
- `check-labs` also fails if an app without a `lab` manifest declares a `/lab` route, so nothing can claim a lab path while skipping the gate.
- The hub has no assets and a `default-src 'none'` CSP; adding styles or scripts needs a CSP change.
