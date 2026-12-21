---
status: accepted
---

# The walkthrough lives in the lab hub as a React app served from Worker assets

Amends [ADR-0005](0005-lab-hub-and-gated-manual-deploy.md) (the hub is no longer "no framework, no assets") and supersedes [ADR-0008](0008-walkthrough-layout-lives-in-react-app.md) (the walkthrough was put in `react-app`, which was the wrong place). The owner's correction (2026-12-21): the `/lab/` root is the techie walkthrough of **all** practice apps, with one layout for every app; each folder in `apps/` is a different practice app that holds the practice for its own topics, and `react-app` is just one of them.

## Decision

- **Where:** `apps/lab-hub`. The Worker keeps routing, security headers, the SEO head (`buildHead`), `robots.txt`, `sitemap.xml`, icons and the stage `noindex`. `/lab/` is HTML with a server-rendered fallback list (every app with its overview and topics, plain links) inside `<div id="root">`; a small React SPA (shadcn/ui, Tailwind 4) replaces it on load. The SPA is built by Vite into `dist-web/lab/assets/` and served from the Workers `ASSETS` binding (`run_worker_first = true`, so only paths the Worker forwards are served: `.js` and `.css` under `/lab/assets/`).
- **Layout:** left = app titles (`nav`), middle = overview with "Open app" first (`main`), right = topics (`aside`); stacked in the same reading order on a phone. One `h1`, one `main`, skip link, `ErrorBoundary`, selection in the URL hash `#/app/<folder>`.
- **Data (build time, `scripts/gen-docs.mjs`):** an entry per `apps/<folder>` with a `lab` manifest (title, topic, first two README paragraphs); a "planned" entry per `apps/<name>` or `python/<name>` that a TRACKER row names but does not exist yet; two "topics only" entries for rows that live in the production repo or only in `docs/`. Right column = the manifest topic plus the TRACKER rows whose "Lives in" starts with that folder. Every TRACKER row lands in exactly one entry. Request-time data is only `LAB_APPS` (published apps), embedded as a JSON block; an app that failed its gate shows as offline with a disabled button, not a dead link.
- **`react-app`** is a plain practice app again: "Baseline Vite + React 19 Worker", a small accessible page with shadcn `Card` and `Button` that links back to `/lab/`. Its walkthrough, TRACKER parser and tests were removed.
- **CSP**, before and after:
  - Before: `default-src 'none'; style-src 'sha256-<hash of the inline style>'; img-src 'self' data:; script-src https://static.cloudflareinsights.com; connect-src https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
  - After: `default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; connect-src https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
  - No inline script or style, no `unsafe-*`, no new host. The two Cloudflare Web Analytics entries stay because the zone injects the beacon and ADR-0007 relies on its field data; every other header is unchanged.
- **shadcn files** (`button`, `badge`, `separator`, `card`, `lib/utils.ts`, `theme.css`) are copied into `web/src/`. `pnpm consistency` pins `apps/react-app`'s copy to the other repos; `web/src/ui-copy.test.ts` pins the hub's copy to react-app's, so all stay byte-identical without editing `docs/CONVENTIONS.md` (which is identical in three repos).

## Considered Options

- **Hub SPA from Worker assets (chosen):** shadcn/ui needs React; the page is one Worker, one URL, one deploy that already runs last with `LAB_APPS`. Costs a build step and a CSP change.
- **Vanilla HTML plus shadcn-like CSS, no JS (the status quo of ADR-0005):** keeps `default-src 'none'`, nothing to hydrate and the best Web Vitals, but it is not shadcn/ui, and selecting an app would be a page load per click. Rejected by the owner's "use shadcn/ui".
- **A separate walkthrough app (`apps/walkthrough`) mounted at `/lab/`:** rejected; it would fight the hub for the `/lab/` route, break AGENTS rule 1 (no app without a topic) and need a second gate for the same page.
- **Keep it in `react-app` (ADR-0008):** rejected; it made one practice app the page about all of them.
- **Server-render the whole React tree (SSR on the Worker):** rejected for now; a hand-written fallback list gives crawlers and noscript users the content without a React server runtime.

## Consequences

- **Build step:** `pnpm --filter lab-hub build` now runs `vite build` before the `wrangler` dry run; `lab:deploy` runs the web build before it deploys the hub (the `dist-web` directory must exist). `check-labs` checks the hub's `[assets]` block in both environments and that Vite `base` is `/lab/`. `smoke` also fetches the hub's script and stylesheet.
- **Generated, git-ignored files:** `walkthrough/data.gen.ts`, `assets/assets.gen.ts`, `seo/icons.gen.ts`, `dist-web/`. A stub `assets.gen.ts` lets typecheck and tests run before the first web build.
- **Weight:** about 88 kB gzip of JS and 5 kB of CSS on `/lab/`, up from 0 JS. `pnpm vitals` still gates it (numbers in HANDOFF).
- **Risk:** the server fallback and the SPA are two renderings of one dataset; drift between them is limited by both reading `data.gen.ts`, and by the axe test on the fallback. A swap from fallback to SPA can shift layout; CLS is gated by `pnpm vitals`.
- Adding a practice app or a topic is a manifest, a README and a TRACKER row; no hub code changes (README of `apps/lab-hub`).
- The sitemap still lists `/lab/` and each published lab: hash routes (`#/app/<id>`) are not separate URLs for crawlers, so they are not listed.
- Reversible: delete `web/`, the `[assets]` blocks and the `walkthrough`/`assets` modules, and restore the inline-style page from git history (commit `2295f9d`).
