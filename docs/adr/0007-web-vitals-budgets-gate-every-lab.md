---
status: accepted
---

# Web Vitals budgets gate every lab

Drivers: the owner wants every lab, current and future, to meet Core Web Vitals (2026-12-15); AGENTS rule 5 wants numbers, not claims; a new app must be covered without extra setup; CI time stays under a few minutes.

- **Gate:** `pnpm vitals` runs Lighthouse CI (`@lhci/cli`, config `lighthouserc.cjs`) against the `/lab/` hub and every `apps/<dir>` that has a `lab` manifest. It runs in `verify` after `pnpm build` on GitHub Actions and GitLab CI, so a failing budget blocks the deploy.
- **Serving:** `scripts/vitals-serve.mjs` runs `wrangler dev` on each built Worker (hub on 4400, apps on 4401 and up, each with its own inspector port). Pages are served by workerd with their `_headers` and CSP, as in production.
- **Conditions:** Lighthouse mobile defaults (simulated slow 4G, 4x CPU), median of 3 runs per URL.
- **Blocking (error):** LCP ≤ 2500 ms, CLS ≤ 0.1, TBT ≤ 200 ms (lab stand-in for INP), performance ≥ 0.9, accessibility ≥ 0.95.
- **Warning:** FCP ≤ 1800 ms, best practices ≥ 0.9, SEO ≥ 0.9, DOM ≤ 800 elements.
- **Field data:** every lab CSP allows the Cloudflare Web Analytics beacon (`static.cloudflareinsights.com`, `cloudflareinsights.com`), which reports real-user LCP, INP and CLS.

## Considered Options

- **Blocking budgets in CI (chosen)**: regressions stop before stage; cost about 50 s per run with two pages.
- **Warn-only, like `rohan-fullstack-lab/apps/web/lighthouserc.json`**: rejected; warnings in a learning repo get ignored.
- **Field data only (RUM)**: rejected as the gate; it needs traffic and reports after the fact. Kept as the second signal.
- **Per-app Lighthouse config**: rejected; one root config covers new apps by default. An app can be special-cased in `lighthouserc.cjs` when a topic needs it.

## Evidence

Conditions: local `wrangler dev`, Chrome 158, Lighthouse 13.8.0, mobile, median of 3. Hub before = commit `d0a0363` (plain list), after = `0c24c76` (landing page).

| Metric         | Hub before | Hub after | Delta  | react-app |
| -------------- | ---------- | --------- | ------ | --------- |
| Performance    | 1.00       | 1.00      | 0      | 1.00      |
| LCP (ms)       | 604        | 644       | +40    | 763       |
| TBT (ms)       | 6          | 0         | -6     | 0         |
| CLS            | 0          | 0         | 0      | 0         |
| Accessibility  | 0.91       | 1.00      | +0.09  | 1.00      |
| SEO            | 0.82       | 0.91      | +0.09  | 1.00      |
| DOM elements   | 10         | 303       | +293   | 7         |
| Transfer bytes | 674        | 6,037     | +5,363 | 70,577    |

The landing page is 9x heavier but still one HTML response with no JS, so LCP moved 40 ms, well inside 2.5 s; accessibility and SEO improved. Hub SEO stays below 1.0 only because `/robots.txt` belongs to the domain root, not the hub. react-app best practices went 0.96 to 1.00 after adding an inline favicon (the 404 on `/favicon.ico` was a console error).

## Consequences

- A new lab is measured as soon as it has a `lab` manifest; no config change.
- `pnpm vitals` needs Chrome and a prior `pnpm build`; it is not in git hooks (too slow). Reports land in the ignored `reports/vitals/`; CI uploads them on failure.
- GitLab CI installs Chromium in `node:24` for the step.
- Lab numbers are a floor, not proof: INP needs field data or a Lighthouse user flow per topic.
