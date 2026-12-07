---
name: perf-audit
description: Measures frontend performance with reproducible before/after evidence (DOM size and depth, Core Web Vitals, long tasks, bundle size, carbon estimate, Lighthouse and Lighthouse user flows) and records it in the topic note. Use for browser-internals, performance, DOM-depth, sustainability, Lighthouse-user-flow and bundle topics, or before claiming any change is faster or smaller.
metadata:
  repo: frontend-architecture-lab
---

# Performance audit

A claim without a baseline is an opinion. Every audit is **measure, change one thing, re-measure, record**.

## Fix the conditions first

Record these once at the top of the topic note's evidence; reuse them for the "after" run:

- URL and git commit of the target; production build (`next build && next start`, `vite build && vite preview`), never dev mode.
- Chrome version, Incognito with no extensions, DevTools CPU throttling (4x) and network preset ("Fast 4G").
- Number of runs. Use the **median of 3** for anything timed.

## Tools by question

| Question                       | Tool                                                                                                              |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| How big and deep is the DOM?   | [scripts/dom-stats.js](scripts/dom-stats.js) in the Console: elements, max depth, max children                    |
| Where does the main thread go? | DevTools Performance: record about 5 s of interaction; note Long Tasks (>50 ms), Recalculate Style, Layout        |
| Load and Core Web Vitals (lab) | `npx -y lighthouse <url> --preset=desktop --output=json --output-path=./reports/<name>.json` (and mobile default) |
| Interactions, INP, multi-step  | Lighthouse user flows: `startFlow` from `lighthouse` with Puppeteer (navigation, timespan, snapshot)              |
| Real users                     | Chrome UX Report / PageSpeed Insights field data for the production URL                                           |
| Bundle size                    | `rohan-fullstack-lab`: `pnpm web:analyze`; Vite apps: `npx -y vite-bundle-visualizer`                             |
| Carbon estimate                | `@tgwf/co2` (Sustainable Web Design model) over transferred bytes                                                 |

Reports go to `apps/<slug>/reports/` or the target repo's ignored report folder; `*.report.html` is git-ignored. Commit JSON summaries only if they are small.

## Record

In the topic note, one table per step:

| Metric | Before | After | Delta | Tool / conditions |
| ------ | ------ | ----- | ----- | ----------------- |

Then one sentence of interpretation: which change caused the delta and whether it matters to users (compare with thresholds: LCP 2.5 s, INP 200 ms, CLS 0.1, Lighthouse DOM warning at about 800 elements, error at about 1,400, depth over 32, more than 60 children).

## Rules

- Change one variable between before and after.
- Never report a single run of a timing metric.
- If DevTools recording is needed, prepare the page and steps, mark the step `You`, and leave a blank row for the numbers.
