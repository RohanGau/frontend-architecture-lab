# lab-hub

The `/lab/` root page: a techie walkthrough of every practice app in this repo, with the same layout for all of them. App titles on the left, the selected app's overview in the middle with "Open app" at the very top, and the topics that app practises on the right. It is a Cloudflare Worker that owns `rohangautam.dev/lab`, server-renders the HTML and serves a small React SPA (shadcn/ui) from static assets ([ADR-0010](../../docs/adr/0010-walkthrough-lives-in-the-lab-hub.md), amending [ADR-0005](../../docs/adr/0005-lab-hub-and-gated-manual-deploy.md)).

It is not a lab itself and has no `lab` manifest, so it is not in its own nav. Every `apps/<folder>` with a `lab` manifest is an entry; apps the TRACKER plans under `apps/<name>` show as planned.

| Path                  | Response                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `/lab`                | 308 to `/lab/`                                                                             |
| `/lab/`               | The walkthrough: HTML with the SEO head and a no-JS fallback list, then the SPA takes over |
| `/lab/assets/*`       | The built SPA (`.js`, `.css`), immutable, from the `ASSETS` binding                        |
| `/lab/<file>`         | Icons, `robots.txt`, `sitemap.xml` (served by the Worker itself)                           |
| other `/lab/...` path | 404 page (paths a lab app claims never reach here)                                         |

`LAB_APPS` is a JSON array of `{ slug, title, topic? }`. `pnpm lab:deploy` sets it to the apps that passed their checks and deployed in that run. The default in `wrangler.toml` is `[]`.

```bash
pnpm --filter lab-hub dev        # http://localhost:8787/lab/ (empty list)
pnpm --filter lab-hub test
pnpm lab:deploy --stage --dry-run   # from the repo root: full gated run, no upload
```

Types for `env` come from `wrangler types` (`worker-configuration.d.ts`, git-ignored; `typecheck` regenerates it).

Removing a lab: delete `apps/<app>`, run `pnpm lab:deploy`, then `wrangler delete --name <app>` and `--name <app>-stage` (ADR-0005).

## SEO, icons and crawl files

Head tags come from `shared/site-meta.ts` (same source as react-app, [ADR-0009](../../docs/adr/0009-seo-and-branding-share-one-source.md)). The module `src/modules/seo` serves `/lab/favicon.svg`, `favicon.ico`, `icon-*.png`, `apple-touch-icon.png`, `robots.txt` and `sitemap.xml` (`/lab/` plus each lab in `LAB_APPS`). Icons are `shared/brand/*` embedded as base64 by `pnpm gen` into the git-ignored `icons.gen.ts`. On `stage.` hosts every response carries `X-Robots-Tag: noindex, nofollow` and the pages a `noindex` meta. Tests: `src/seo.test.ts`.

## The walkthrough

Layout, from left to right (stacked in the same reading order on a phone): **nav** (`aria-label="Practice apps"`, one link per entry), **main** (Open app first, then `h1`, overview, facts), **aside** (`Topics for <app>`). The selection is the URL hash, `#/app/<folder>`, so every view is linkable; there is no router library. Entries come in three kinds:

| Kind      | Source                                                                           | Open app                                                     |
| --------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `app`     | `apps/<folder>` with a `lab` manifest: title, topic, README first two paragraphs | `/lab/<folder>/` when the last gated deploy published it     |
| `planned` | TRACKER rows whose "Lives in" starts with `apps/<name>` or `python/<name>`       | disabled, with the reason                                    |
| `link`    | rows that live in the production repo, or only in `docs/`                        | opens the production repo or the tracker; nothing is dropped |

Right column = the app's `lab.topic` ("what this app practises") plus every TRACKER row that lives in that folder. An app that is in `apps/` but missing from `LAB_APPS` (failed its gate, or never deployed) shows as "offline" with a disabled button instead of a dead link.

**Add a practice app:** create `apps/<folder>` with a `"lab": { "title", "topic" }` manifest in `package.json` and a README whose first two paragraphs are the overview (`pnpm check` then enforces the mount). Rebuild the hub (`pnpm --filter lab-hub gen`, or any `build`/`test`); the entry appears. **Add its topics:** write the TRACKER row's "Lives in" as `` `apps/<folder>` (here) ``; a planned entry becomes the real one with no further edit. **Plan an app:** only add the TRACKER row; it shows as planned.

Data flow: `scripts/gen-docs.mjs` reads `docs/TRACKER.md`, `docs/adr/*.md`, the manifests and READMEs through the pure builder `src/modules/walkthrough/build.ts` and writes the git-ignored `data.gen.ts`. The Worker uses it for the fallback HTML; the SPA (`web/`) bundles it. Only one thing is request-time: which apps are published (`LAB_APPS`), embedded as a `<script type="application/json" id="hub-state">` block (data, never executed).

Layout of the code: `src/worker.ts` (routing, headers, CSP), `src/modules/{catalog,page,seo,assets,walkthrough,docs}`, `web/` (SPA: `Walkthrough.tsx`, `use-hash-app.ts`, shadcn files copied from `apps/react-app` and pinned identical by `web/src/ui-copy.test.ts`).

## Build, CSP and tests

`pnpm --filter lab-hub build` runs gen-docs, `vite build --config web/vite.config.ts` (to the git-ignored `dist-web/lab/assets/`, hashed names recorded in `src/modules/assets/assets.gen.ts`) and a `wrangler deploy --dry-run`. `lab:deploy` runs the web build before it deploys the hub, so the `ASSETS` directory always exists. `wrangler.toml` has `[assets] directory = "./dist-web"`, `binding = "ASSETS"` and `run_worker_first = true` in both environments (the Worker stays in charge of routing and headers).

CSP (every response): `default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; connect-src https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. No inline script or style; the Cloudflare entries are the Web Analytics beacon the zone injects (field Web Vitals, ADR-0007). Tests: `src/worker.test.ts` (routes, exact CSP, assets), `src/seo.test.ts` (head, icons, stage noindex), `src/a11y.test.ts` (axe on the fallback), `web/src/Walkthrough.test.tsx` (landmarks, selection, Open app, axe on five entries), `web/src/drift.test.tsx` (TRACKER vs data vs rendered page), `src/modules/walkthrough/build.test.ts`. Web Vitals: `pnpm vitals` from the repo root; numbers in [ADR-0007](../../docs/adr/0007-web-vitals-budgets-gate-every-lab.md) and ADR-0010.
