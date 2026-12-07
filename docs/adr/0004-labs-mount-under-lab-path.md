---
status: accepted
---

# Labs mount at rohangautam.dev/lab/<app>/, each Worker claiming its own zone route

Supersedes the `frontend-architecture-lab` row of `rohan-fullstack-lab/docs/adr/0002` (`labs.rohangautam.dev`). Driver: the owner wants every lab under the portfolio's single domain (`rohangautam.dev/lab/...`) as a portfolio story. Second driver: adding a lab must never need a change or deploy in `rohan-fullstack-lab`.

Each app in `apps/<app>` is its own Cloudflare Worker (static assets, or SSR when needed) and declares two Worker routes on the `rohangautam.dev` zone: `rohangautam.dev/lab/<app>` and `rohangautam.dev/lab/<app>/*` (stage: same on `stage.rohangautam.dev`), with `workers_dev = false`. Two exact patterns instead of `/lab/<app>*`, so one app can never capture another whose name starts with it (`react-app` vs `react-app-v2`). The URL segment is the folder name. Per app, three settings must agree: Vite `base: '/lab/<app>/'`, `wrangler.toml` `assets.base_path = "/lab/<app>"`, and `_headers` paths prefixed with `/lab/<app>/`. `apps/react-app` is the reference.

## Considered Options

- **Per-app zone routes (chosen)**: no hop through another Worker, no production change per lab, and Cloudflare picks the most specific route, so `/lab/<app>/*` never touches `/`, `/admin*` or other labs.
- **Two-tier `edge-router` → `lab-router` Worker**: rejected for now; it adds a Worker hop and a single point of failure in front of every lab, and needs one production change to start. Revisit if labs need shared logic at the edge (auth, an index page, A/B).
- **One `edge-router` rule per lab in `rohan-fullstack-lab`**: rejected; couples every new lab to a production deploy.
- **`labs.rohangautam.dev` or `<app>-lab.rohangautam.dev` subdomains**: rejected by the owner; zero `base` config and real origin isolation, but not on the main domain.

## Consequences

- **Accepted risk: same origin as production.** Labs share `localStorage`, `IndexedDB`, cookies and Service Worker scope with `rohangautam.dev` and `/admin/`. Any lab script can read the admin refresh token (`admin-panel.refresh-token`, `rohan-fullstack-lab/apps/admin-panel/src/auth/session.ts`). The owner accepted this on 2026-12-08 and will harden token storage separately.
- Guardrails until then: prefix storage keys with `lab:<app>:`; register Service Workers only with scope `/lab/<app>/`; no third-party script without a CSP entry; keep tokens and secrets out of the browser (BFF route).
- API calls from labs pass CORS for free (`https://rohangautam.dev` is already allowed), so a lab bug can hit the production API as a first-party origin.
- Every new framework needs base-path setup (Vite/Astro `base`, Next.js `basePath`); some dev servers and libraries assume `/`.
- Nothing serves `rohangautam.dev/lab` itself yet; an index needs either a page in `apps/web` or a `lab-index` Worker here.
- Labs that cannot run on a Worker (Docker, ElectricSQL, Python) stay local.
