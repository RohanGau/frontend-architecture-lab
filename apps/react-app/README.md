# react-app

React 19 + Vite + TypeScript single-page app, deployed as a **Cloudflare Worker with static assets** (not Pages) at `rohangautam.dev/lab/react-app/` (stage: `stage.rohangautam.dev/lab/react-app/`). `@cloudflare/vite-plugin` runs the Workers runtime in `vite dev` and emits the deploy config on `vite build`.

The mount path is set in three places that must agree ([ADR-0004](../../docs/adr/0004-labs-mount-under-lab-path.md)): `base` in `vite.config.ts`, `assets.base_path` and `routes` in `wrangler.toml`, and the paths in `public/_headers`.

## Walkthrough page

> Superseded by the `/lab/` docs site in [`site/`](../../site) ([ADR-0010](../../docs/adr/0010-lab-docs-site-is-a-next-static-export.md)). The walkthrough still builds and ships here until it is removed in a follow-up.

The page is a techie walkthrough with the same three regions for every app: titles in the left `nav`, the selected app's overview in `main` (the "Open app" link first), and its topics in the right `aside`. The selection is the URL hash, `#/app/<id>`, so every view is linkable. DOM order is the reading order at every width: phones (< `md`) get one column with the app nav as a sideways-scrolling row, tablets (`md`) a nav column with overview then topics, desktops (`lg`) three columns. An `ErrorBoundary` in `src/components/app/` wraps the app; an unknown `#/app/<id>` falls back to the first app and the URL is rewritten to match.

- `src/components/walkthrough/WalkthroughLayout.tsx`: the one layout component (props: `apps`, `topics`, `noteHref`).
- `src/lib/walkthrough-data.ts`: the `apps` list (hand-written) and `topics`, parsed from `docs/TRACKER.md` by `src/lib/walkthrough.ts` through a Vite `?raw` import ([ADR-0008](../../docs/adr/0008-walkthrough-layout-lives-in-react-app.md)).
- **Add an app:** append a `WalkApp` entry to `apps` (omit `url` and set `noUrlReason` for one that is not deployed). **Add a topic:** add a row to a table in `docs/TRACKER.md`; a "Lives in" cell that starts with `rohan-fullstack-lab` maps to that entry, any other to `frontend-architecture-lab`. To map a topic to a different app, extend `appIdFor` in `src/lib/walkthrough.ts`.
- `App.test.tsx` checks landmarks, selection, the Open app link, axe, and that the parsed topics match the TRACKER rows.

## SEO and branding

`index.html` holds only a `<!--seo-head-->` marker; `seo-plugin.ts` replaces it at build time with the tags from `shared/site-meta.ts` (title, description, canonical, Open Graph, Twitter, theme-color, robots, icon links, JSON-LD) ([ADR-0009](../../docs/adr/0009-seo-and-branding-share-one-source.md)). Icons in `public/` are copies of `shared/brand/`. A `CLOUDFLARE_ENV=stage` build (`pnpm build:stage`) emits `noindex, nofollow` in the meta tag and as `X-Robots-Tag` in `dist/_headers`. Tests: `src/seo.test.ts`. Change site-wide text in `shared/site-meta.ts`, page text in `seo-plugin.ts`.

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

Normally you don't deploy by hand: a push to `develop` deploys stage and a merge to `main` deploys production from GitHub Actions ([ADR-0006](../../docs/adr/0006-deploy-from-ci-by-branch.md)). Locally, `pnpm lab:deploy --stage` (then `--prod`) runs this app's checks, deploys it only if they pass, and lists it on the `/lab/` docs site from its `lab` manifest in `package.json` ([ADR-0005](../../docs/adr/0005-lab-hub-and-gated-manual-deploy.md)). The commands above deploy this app alone and do not update the docs site.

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
