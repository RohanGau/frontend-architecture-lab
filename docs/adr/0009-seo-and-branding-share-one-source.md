---
status: accepted, amended by 0010
---

# SEO and branding share one source and match production

> Amended by [ADR-0010](0010-lab-docs-site-is-a-next-static-export.md): the hub Worker is replaced by the Next.js site in `site/`. It builds the same tags with the Next Metadata API from `shared/site-meta.ts`, copies `shared/brand/` icons into its export, and generates `robots.txt` and `sitemap.xml` (every docs page plus each live lab).

Drivers: the owner wants the lab apps to carry the same favicon, social cards and SEO as `rohangautam.dev` (2026-12-20); stage must never be indexed; both apps keep a strict CSP (hub `default-src 'none'`, react-app `script-src 'self'`); no new runtime dependency.

## Decision

- **One source:** [shared/site-meta.ts](../../shared/site-meta.ts) holds the site name, description, theme color, OG image, origins per env and `buildHead()`, which returns the head tags. The hub Worker and the react-app Vite plugin (`apps/react-app/seo-plugin.ts`) both import it, so the two cannot drift. It has no imports and no DOM or Node use. Icons live once in [shared/brand/](../../shared/brand/); react-app copies them into `public/` (a test fails if a copy differs), the hub embeds them as base64 at `pnpm gen` time.
- **Match production** (`apps/web/src/app/layout.tsx`): theme color `#0ea5e9`, robots `index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1`, Open Graph (`website`, `en_US`, 1200x630 image with alt), Twitter `summary_large_image`, same OG image URL, author/creator/publisher, icon link set (svg, ico, 16/32/48/192 png, apple-touch). Title pattern `%s · Frontend Architecture Lab`, hub home `Frontend Architecture Lab – Rohan Kumar`.
- **Canonical per env:** `https://rohangautam.dev/lab/...` in production, `https://stage.rohangautam.dev/lab/...` on stage. The hub reads the env from the hostname; react-app from `CLOUDFLARE_ENV` at build.
- **Stage noindex:** `<meta name="robots" content="noindex, nofollow">` on every page plus `X-Robots-Tag: noindex, nofollow` (hub: every response including icons and sitemap; react-app: appended to `dist/_headers` by the plugin on stage builds). The hub 404 page is noindex in every env.
- **Hub serves its own files** under `/lab/`: `favicon.svg`, `favicon.ico`, `icon-*.png`, `apple-touch-icon.png`, `robots.txt`, `sitemap.xml` (`/lab/` plus each published lab). CSP `img-src` went from `data:` to `'self' data:`. react-app has no robots.txt or sitemap: a crawler reads only the root `/robots.txt`, and its one URL is listed in the hub sitemap.
- **JSON-LD:** `CollectionPage` on the hub, `WebApplication` on react-app. A `type="application/ld+json"` block is data, never executed, so `script-src` is unchanged (no hash, no `unsafe-inline`). `<` is escaped in the JSON.

## Deliberate differences from production

- **Production's own brand files are damaged** in `rohan-fullstack-lab/apps/web/public` (checked 2026-12-20): `favicon.svg`, `icon-512.png`, `icon.png`, `favicon.png` and `favicon.ico` are cut off at exactly 64 KiB (invalid SVG, PNG without IEND, top half of the image), and `icon-192.png` is 0 bytes. Only `icon-16/32/48.png` are intact. The lab uses those three, builds a real multi-size `favicon.ico` from them, upscales the 48 px avatar to 180/192 px (soft, but whole), and wraps the 48 px PNG in a small `favicon.svg`. No 512 px icon and no web manifest (production has none either).
- No `lastmod` in the sitemap (the hub does not know when a lab changed); no `Host:` line in robots.txt.
- Hub description is the lab's own, not the personal-site one.

## Alternatives rejected

- Depend on the production site for icons or `og:image` host changes: breaks when production moves, and the lab CSP would need new hosts.
- A shared workspace package: AGENTS rule 1 allows it now (two apps), but a plain file plus a `package.json` with `"type": "module"` is enough and needs no build step.
- `vite-plugin-pwa` or a SEO library: a new dependency for about 80 lines.

## For the owner: what `rohan-fullstack-lab` needs (not done here)

1. In `apps/web/public/robots.txt` add `Sitemap: https://rohangautam.dev/lab/sitemap.xml` (the root file is the only robots.txt crawlers read).
2. If `apps/web/src/app/sitemap.ts` becomes a sitemap index, list `/lab/sitemap.xml` there; stage keeps its own noindex.
3. Re-export `favicon.svg`, `icon-512.png`, `icon-192.png` and `favicon.ico` from the original artwork; they are truncated in git. Then replace the files in `shared/brand/` here and run `pnpm gen` in `apps/lab-hub` and copy to `apps/react-app/public`.
4. Check that stage sends noindex (production `_headers` has no `X-Robots-Tag`; this lab does).

## Consequences

- Changing a brand string is one edit in `shared/site-meta.ts`; tests in both apps fail if it drifts from what they assert.
- Reversible: delete the plugin and the hub module and restore the data-URI icon.
- Revisit when a third lab with its own page needs per-page metadata; then export a `headFor(app)` helper from `shared/`.
