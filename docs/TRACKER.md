# Practice tracker index

Maps every topic in _Frontend Architecture: Learning Roadmap & Practice Tracker_ to where its hands-on work lives. Rule of thumb: if the exercise improves the real site, do it on a branch of `rohan-fullstack-lab`; if it needs a new runtime, Docker services or a throwaway PoC, it gets its own app here.

Status: `todo` · `in progress` · `done`. A `done` row must link a note, ADR or app that exists (`check-agents` enforces it).

## Core modules

| #   | Topic                                     | Lives in                                                | Status |
| --- | ----------------------------------------- | ------------------------------------------------------- | ------ |
| 1   | Browser internals & rendering pipeline    | `rohan-fullstack-lab/apps/web` (DevTools traces)        | todo   |
| 2   | Component design & UI architecture        | `rohan-fullstack-lab/apps/admin-panel` (branch)         | todo   |
| 3   | State management architecture             | `rohan-fullstack-lab/apps/admin-panel` (TanStack Query) | todo   |
| 4   | Routing, rendering strategies & fetching  | `rohan-fullstack-lab/apps/web` (branch)                 | todo   |
| 5   | Build systems, bundling & tooling         | `rohan-fullstack-lab/apps/web` (`pnpm web:analyze`)     | todo   |
| 6   | Performance engineering & Core Web Vitals | `rohan-fullstack-lab/apps/web` (`lighthouserc.json`)    | todo   |
| 7   | Security, accessibility & testing         | `rohan-fullstack-lab/apps/web` (`security-headers.mjs`) | todo   |
| 8   | Scalable systems & micro-frontends        | `apps/module-federation-spike` (here)                   | todo   |

## Special topics

| Topic                                            | Lives in                                                                                        | Status                                                   |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Pragmatic software architecture ("just enough")  | `docs/` here: drivers + C4 (`architecture.mmd`)                                                 | in progress ([note](topics/pragmatic-architecture.md))   |
| Web Browser Engineering, part 1                  | `python/browser-engineering` (here)                                                             | todo                                                     |
| Birds and frogs                                  | `rohan-fullstack-lab` (audit a real patch, `docs/rfc/RFC-001.md`)                               | todo                                                     |
| Building software is a losing game               | `rohan-fullstack-lab` (`COMPLEXITY_AUDIT.md` for one module)                                    | todo                                                     |
| Astro + shared element / view transitions        | `apps/astro-faux-spa` (here)                                                                    | todo                                                     |
| AI web apps with Replicate, Astro & Preact       | `apps/astro-replicate` (here)                                                                   | todo                                                     |
| Web sustainability & bundle size                 | `rohan-fullstack-lab/apps/web` (bundle + `@tgwf/co2` budget)                                    | todo                                                     |
| Maxi Ferreira synthesis                          | Covered by the Donut, DOM depth, Lighthouse and TanStack DB rows                                | todo                                                     |
| Fundamentals of frontend architecture (4 stages) | `docs/` here (design doc, sequence diagram) + boundary rules in fullstack-lab                   | todo                                                     |
| The least worst architecture                     | `docs/` here ([ARD.md](ARD.md): drivers and sliders drafted; matrix and ADR next)               | in progress ([note](topics/least-worst-architecture.md)) |
| Visualizing frontend architecture (C4)           | `docs/architecture.mmd` (L1–L2 drafted); L3–L4 for `apps/web` next                              | in progress ([note](topics/c4-visualization.md))         |
| Modular monoliths & module boundaries            | `rohan-fullstack-lab/apps/admin-panel` (eslint-plugin-boundaries)                               | todo                                                     |
| Lighthouse user flows                            | `rohan-fullstack-lab/apps/web` (Puppeteer + Lighthouse `startFlow`)                             | todo                                                     |
| TanStack DB, local-first sync                    | `apps/local-first-sync` (here, Docker Postgres + ElectricSQL)                                   | todo                                                     |
| Riskstorming & designing for change              | [docs/RISKSTORMING.md](RISKSTORMING.md) here, over `architecture.mmd` (draft; session is yours) | in progress ([note](topics/riskstorming.md))             |
| How deep is your DOM?                            | `rohan-fullstack-lab/apps/web` (measure, flatten, re-measure)                                   | todo                                                     |
| RSC composition & donut components               | `rohan-fullstack-lab/apps/web` (App Router)                                                     | todo                                                     |

## Decisions already recorded

- `rohan-fullstack-lab/docs/adr/0002` — repo topology and edge routing (covers _Least Worst Architecture_ step 4 for the ecosystem).
- `rohan-fullstack-lab/docs/adr/0003` — move `apps/web` off next-on-pages (proposed).
- `docs/adr/0001` (here) — docs first, one app per topic.
- `docs/adr/0002` (here) — agent context lives in the repo (AGENTS.md, `docs/agents/`, `.agents/skills/`).
- `docs/adr/0003` (here) — husky hooks (pre-commit, commit-msg, pre-push) and CI on GitHub Actions and GitLab.
- `docs/adr/0004` (here) — labs mount at `rohangautam.dev/lab/<app>/` via per-app zone routes; same-origin risk accepted. Amends `rohan-fullstack-lab/docs/adr/0002`.
- `docs/adr/0005` (here) — `apps/lab-hub` owns `/lab`; apps opt in with a `lab` manifest; `pnpm lab:deploy` publishes only apps whose checks pass.
- `docs/adr/0006` (here) — CI deploys by branch (`develop` → stage, `main` → production) through GitHub Environments; `main` protected.
- `docs/adr/0007` (here) — blocking Lighthouse CI budgets (LCP, CLS, TBT, performance, accessibility) gate every lab via `pnpm vitals`.
- `docs/adr/0008` (here) — the techie walkthrough layout (title left, overview middle, topics right) lives in `apps/react-app` and parses this file at build time.
- `docs/adr/0009` (here) — SEO and branding: one shared head source (`shared/site-meta.ts`), production brand parity, stage `noindex`, hub-served icons, sitemap and robots.
- `docs/adr/0010` (here) — `/lab/` is a Next.js static-export docs site in `site/` (topics left, content middle, headings right); replaces `apps/lab-hub`, supersedes 0008.
- `docs/adr/0011` (here) — topic pages can build from the `architecture` Learning release that `rohan-fullstack-lab` publishes (fetched in CI when `LEARNING_USE_RELEASE` is `true`); `docs/` stays the default.

## Decisions (shared index)

Each repo keeps its own ADR numbering (no renumbering). Same decisions, one link per repo (the playground shell has no LAB entry: the lab has no playground); this repo's links are relative, the others are GitHub URLs. `scripts/check-agents.mjs` checks that every ADR here is indexed and that sibling links resolve when the sibling is checked out. `frontend-architecture-lab/scripts/check-consistency.mjs` checks the shared files across all three.

- Tooling: [js-fundamentals ADR-0001](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0001-pnpm-hooks-ci.md), [data-structure-and-algorithm ADR-0001](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0001-tooling-and-solved-wip-gates.md), [frontend-architecture-lab ADR-0003](adr/0003-git-hooks-and-ci.md)
- Deploy: [js-fundamentals ADR-0002](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0002-deploy-playground-at-js-path.md), [data-structure-and-algorithm ADR-0002](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0002-deploy-playground-at-dsa-path.md), [frontend-architecture-lab ADR-0006](adr/0006-deploy-from-ci-by-branch.md)
- Web Vitals: [js-fundamentals ADR-0003](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0003-web-vitals-budgets.md), [data-structure-and-algorithm ADR-0003](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0003-web-vitals-budgets.md), [frontend-architecture-lab ADR-0007](adr/0007-web-vitals-budgets-gate-every-lab.md)
- Playground shell: [js-fundamentals ADR-0004](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0004-shared-playground-shell.md), [data-structure-and-algorithm ADR-0004](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0004-shared-playground-shell.md)
- Learning releases: [js-fundamentals ADR-0005](https://github.com/RohanGau/js-fundamentals/blob/main/docs/adr/0005-playground-builds-from-a-learning-release.md), [data-structure-and-algorithm ADR-0005](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0005-playground-builds-from-a-learning-release.md), [frontend-architecture-lab ADR-0011](adr/0011-topic-pages-can-build-from-a-learning-release.md)

## Sibling repos (reference, not topics)

Same owner, same domain, separate repos; none is scaffolded here (ADR-0001).

- `data-structure-and-algorithm` — problems, tests and visualizers. Live: [rohangautam.dev/dsa/](https://rohangautam.dev/dsa/).
- `js-fundamentals` — pure JS/TS reference implementations and patterns. Live: [rohangautam.dev/js/](https://rohangautam.dev/js/).
- `rohan-fullstack-lab` — production site; most core-module work lives there.

## Apps not yet tied to a topic

- `apps/react-app` — React 19 + Vite SPA, reference app for the `/lab/<app>/` mount (ADR-0004) and the techie walkthrough of every app and topic (ADR-0008). Live: [rohangautam.dev/lab/react-app/](https://rohangautam.dev/lab/react-app/), stage: [stage.rohangautam.dev/lab/react-app/](https://stage.rohangautam.dev/lab/react-app/).
- `site/` (not an app) — Next.js docs site at `/lab/`: every topic's curriculum and notes, ADRs, docs and the labs list, built from `docs/` (ADR-0010). Live: [rohangautam.dev/lab/](https://rohangautam.dev/lab/).
