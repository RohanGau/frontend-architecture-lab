# lab-hub

Cloudflare Worker that owns `rohangautam.dev/lab` ([ADR-0005](../../docs/adr/0005-lab-hub-and-gated-manual-deploy.md)). It is not a lab itself and has no `lab` manifest.

| Path                  | Response                                           |
| --------------------- | -------------------------------------------------- |
| `/lab`                | 308 to `/lab/`                                     |
| `/lab/`               | Landing page: live labs, curriculum, decisions     |
| other `/lab/...` path | 404 page (paths a lab app claims never reach here) |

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

## The `/lab/` page

Order is by how often it is needed: live labs first, then how a lab works, the curriculum (with what is in progress now), decisions and references.

| Section    | Source                                                                      |
| ---------- | --------------------------------------------------------------------------- |
| Live labs  | `LAB_APPS`, set by `pnpm lab:deploy`                                        |
| Curriculum | `docs/TRACKER.md` (both tables, including the note link in the status cell) |
| Decisions  | `docs/adr/NNNN-*.md` (`# Title` and `status:` frontmatter)                  |

`scripts/gen-docs.mjs` reads the docs into `src/modules/docs/docs.gen.ts` (git-ignored). `dev`, `build`, `typecheck` and `test` run it first, and every push to `develop`/`main` deploys, so the page follows the docs. A TRACKER status other than `todo`, `in progress` or `done` fails the build.

Modules: `catalog` (parse `LAB_APPS`), `docs` (parse TRACKER and ADRs), `page` (HTML and CSS). No JavaScript of ours runs in the browser. The inline `<style>` is allowed by its SHA-256 hash in the CSP; the only scripts allowed are the Cloudflare Web Analytics beacon the zone injects. Web Vitals: `pnpm vitals` from the repo root measures this page and every lab with blocking budgets; numbers in [ADR-0007](../../docs/adr/0007-web-vitals-budgets-gate-every-lab.md).
