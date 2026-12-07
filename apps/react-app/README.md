# react-app

React 19 + Vite + TypeScript single-page app, deployed as a **Cloudflare Worker with static assets** (not Pages). `@cloudflare/vite-plugin` runs the Workers runtime in `vite dev` and emits the deploy config on `vite build`.

## Develop

Run from the repo root (or drop `--filter react-app` inside `apps/react-app`):

```bash
pnpm --filter react-app dev    # http://localhost:5175
pnpm --filter react-app test   # Vitest + Testing Library
pnpm --filter react-app lint
```

## Build and deploy

| Environment | Worker name       | Command                                                                     |
| ----------- | ----------------- | --------------------------------------------------------------------------- |
| Stage       | `react-app-stage` | `pnpm --filter react-app deploy:stage` (builds with `CLOUDFLARE_ENV=stage`) |
| Production  | `react-app`       | `pnpm --filter react-app deploy:prod`                                       |

Both end in `wrangler deploy`, which follows `.wrangler/deploy/config.json` to the generated `dist/wrangler.json`. Check what will ship without deploying: `pnpm --filter react-app build && pnpm --filter react-app exec wrangler deploy --dry-run`.

## Cloudflare setup (one time)

1. `pnpm --filter react-app exec wrangler login` (or set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in CI; the token needs **Workers Scripts: Edit**).
2. Run a first deploy. The Worker appears in the dashboard under **Workers & Pages** and is served at `https://react-app.<account>.workers.dev` (stage: `react-app-stage.<account>.workers.dev`).
3. **Custom domain:** add `routes = [{ pattern = "your.host.name", custom_domain = true }]` to the top level of `wrangler.toml` (production) and to `[env.stage]` (stage). The zone must be on your Cloudflare account; DNS is created for you. To mount under a path of an existing domain instead, see `apps/edge-router` in `rohan-fullstack-lab` and [ADR-0002](https://github.com/RohanGau/rohan-fullstack-lab/blob/develop/docs/adr/0002-multi-repo-verticals-composed-at-the-edge.md).
4. **Git-connected builds (optional):** in the dashboard, **Workers & Pages → react-app → Settings → Builds**, connect the repo with root directory `apps/react-app`, build command `pnpm install --frozen-lockfile && pnpm build`, deploy command `npx wrangler deploy`.

## Configuration notes

- `wrangler.toml` — `[assets] not_found_handling = "single-page-application"` serves `index.html` for client-side routes. Add bindings (KV, R2, secrets) here.
- `public/_headers` — security headers and immutable caching for `/assets/*`. The CSP is strict (`'self'` only); extend `connect-src` when the app calls an API.
- Build-time variables use the `VITE_` prefix; copy values into `.env.local` (git-ignored).
- To add server-side logic (API routes), add `main = "src/worker.ts"` to `wrangler.toml` and run `pnpm --filter react-app cf-typegen` for binding types.
