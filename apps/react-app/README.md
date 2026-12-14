# react-app

React 19 + Vite + TypeScript single-page app, deployed as a **Cloudflare Worker with static assets** (not Pages) at `rohangautam.dev/lab/react-app/` (stage: `stage.rohangautam.dev/lab/react-app/`). `@cloudflare/vite-plugin` runs the Workers runtime in `vite dev` and emits the deploy config on `vite build`.

The mount path is set in three places that must agree ([ADR-0004](../../docs/adr/0004-labs-mount-under-lab-path.md)): `base` in `vite.config.ts`, `assets.base_path` and `routes` in `wrangler.toml`, and the paths in `public/_headers`.

## Develop

Run from the repo root (or drop `--filter react-app` inside `apps/react-app`):

```bash
pnpm --filter react-app dev    # http://localhost:5175/lab/react-app/
pnpm --filter react-app test   # Vitest + Testing Library
pnpm --filter react-app lint
```

## Build and deploy

| Environment | Worker name       | Command                                                                     |
| ----------- | ----------------- | --------------------------------------------------------------------------- |
| Stage       | `react-app-stage` | `pnpm --filter react-app deploy:stage` (builds with `CLOUDFLARE_ENV=stage`) |
| Production  | `react-app`       | `pnpm --filter react-app deploy:prod`                                       |

Normally you don't deploy by hand: a push to `develop` deploys stage and a merge to `main` deploys production from GitHub Actions ([ADR-0006](../../docs/adr/0006-deploy-from-ci-by-branch.md)). Locally, `pnpm lab:deploy --stage` (then `--prod`) runs this app's checks, deploys it only if they pass, and lists it on the `/lab/` hub from its `lab` manifest in `package.json` ([ADR-0005](../../docs/adr/0005-lab-hub-and-gated-manual-deploy.md)). The commands above deploy this app alone and do not update the hub.

Both end in `wrangler deploy`, which follows `.wrangler/deploy/config.json` to the generated `dist/wrangler.json`. Check what will ship without deploying: `pnpm --filter react-app build && pnpm --filter react-app exec wrangler deploy --dry-run`.

## Cloudflare setup (one time)

1. `pnpm --filter react-app exec wrangler login` (or set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in CI; the token needs **Workers Scripts: Edit**).
2. Run a first deploy. Wrangler creates the zone routes `rohangautam.dev/lab/react-app` and `rohangautam.dev/lab/react-app/*` (stage: same on `stage.rohangautam.dev`); the `rohangautam.dev` zone must be on the same Cloudflare account, and an API token needs **Zone → Workers Routes: Edit** besides **Workers Scripts: Edit**. `workers_dev = false`, so there is no public `*.workers.dev` copy.
3. **Path, not domain:** the app claims its own route on the zone, so no change to `rohan-fullstack-lab`'s edge-router is needed. Cloudflare picks the most specific route, so this never shadows `/` or `/admin*`.
4. Do not connect Git builds in the dashboard: GitHub Actions deploys (ADR-0006).

## Configuration notes

- `wrangler.toml` — `[assets] not_found_handling = "single-page-application"` serves `index.html` for client-side routes. Add bindings (KV, R2, secrets) here.
- `public/_headers` — security headers for `/lab/react-app/*` and immutable caching for `/lab/react-app/assets/*` (paths are public URL paths, so they include the mount). The CSP is strict (`'self'` only); extend `connect-src` when the app calls an API.
- Storage: prefix any `localStorage`/`IndexedDB` keys with `lab:react-app:`; the origin is shared with production.
- Build-time variables use the `VITE_` prefix; copy values into `.env.local` (git-ignored).
- To add server-side logic (API routes), add `main = "src/worker.ts"` to `wrangler.toml` and run `pnpm --filter react-app cf-typegen` for binding types.
