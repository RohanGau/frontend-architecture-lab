---
status: accepted
---

# /lab/ is a Next.js docs site in site/, built as a static export

The owner wants `/lab/` to read like documentation: every topic in a left sidebar, the topic's curriculum and notes in the middle, its headings on the right, while each `apps/<app>` stays an independent experiment at `/lab/<app>/` (2026-12-21). The JS-free `lab-hub` Worker (ADR-0005) only listed labs, and the walkthrough in `react-app` (ADR-0008) was one page. Drivers: the docs in `docs/` stay the single source; one bad lab must not break `/lab/`; Web Vitals budgets (ADR-0007) and strict CSP (ADR-0009) still hold. Decision: a Next.js 16 app in `site/` (outside `apps/`, so it is not a lab), `output: 'export'` with `basePath: '/lab'`, served by an assets-only Worker that takes over the `lab-hub` routes. `apps/lab-hub` is deleted.

## Considered Options

- **Next static export in `site/` (chosen)**: file-based routes and `generateStaticParams` turn 25 topics, 9 ADRs and 6 docs into 44 pages at build time; client navigation between them; no server to run. The owner asked for Next.
- **Next with SSR on Workers (OpenNext)**: rejected; every page is known at build time, so a server only adds cold starts, a runtime and cost.
- **Astro or a docs generator (Starlight, VitePress)**: rejected; less JS per page, but the owner wants Next practice and the React components to be shared with `react-app`. Revisit if the JS cost below matters.
- **Grow the walkthrough in `react-app`**: rejected; a lab would become the site's shell, so an experiment there could break the docs.
- **Keep `lab-hub` and add pages to it**: rejected; hand-written HTML strings do not scale to a sidebar, a TOC and 44 pages.

## Consequences

- Content is read from `docs/` at build (topic pages can come from a Learning release instead, ADR-0011): TRACKER (status, "Lives in"), `docs/curriculum/roadmap.txt` (Module 1 and the 17 special topics in full; modules 2 to 8 only from its overview table), `docs/topics/<slug>.md` (notes), ADRs, ARD, risks, conventions, glossary, `architecture.mmd`. HANDOFF and PREFERENCES are not published. The slug list lives in `site/src/modules/content/topics.ts`; a test fails if it drifts from TRACKER or the roadmap.
- Links in markdown are rewritten: a link to a rendered doc becomes its site route, anything else in the repo goes to GitHub. No raw HTML is rendered.
- CSP: Next inlines its RSC payload in `<script>` tags. `site/scripts/export.mjs` adds a per-page `<meta>` CSP with the sha256 of each inline script (no `unsafe-inline`); `_headers` adds `frame-ancestors 'none'` and the other headers.
- `lab:deploy` builds the site last with `LAB_APPS` set to the apps that deployed; labs not in that list show as offline. The Worker keeps the name `lab-hub` so its routes move with it. `docs` and `404` are reserved lab folder names (`check-labs`).
- Cost, measured with `pnpm vitals` (Lighthouse mobile, simulated slow 4G, local `wrangler dev`, median of 3): `/lab/` LCP 644 ms with the old JS-free hub, now 765 ms, TBT 14 ms, 226 KiB total; a long topic page LCP 914 ms, 427 DOM elements. All budgets pass with perf and a11y at 100. The cost is about 150 KiB of Next and React runtime per first load.
- Harder: the roadmap's plain-text format is now parsed (tests pin it); Next minor upgrades can change the inline-script output, which the CSP test and a browser check catch.
- Supersedes ADR-0008 (the walkthrough stays in `react-app` as a lab until removed). Amends ADR-0005 (the hub is now this site) and ADR-0009 (the site uses the Next Metadata API from the same `shared/site-meta.ts`).
