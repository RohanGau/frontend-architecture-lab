---
status: superseded by 0010
---

# The walkthrough layout lives in react-app and reads TRACKER at build time

> Superseded by [ADR-0010](0010-walkthrough-lives-in-the-lab-hub.md): the owner meant the `/lab/` root page, not a page inside one practice app. The layout, the hash selection and the build-time TRACKER read moved to `apps/lab-hub`; the options below were weighed for the wrong place.

The owner wants a "techie walkthrough" of the repo: for every app, its title on the left, the overview in the middle with the link to open the app at the top, and its topics on the right, built with shadcn/ui (2026-12-20). `apps/react-app` already has shadcn/ui, Tailwind 4 and the Workers mount, and AGENTS rule 1 forbids a new app without a topic. The decision: one `WalkthroughLayout` component in `react-app`, with apps written in `src/lib/walkthrough-data.ts` and topics parsed from `docs/TRACKER.md` through a Vite `?raw` import.

## Considered Options

- **Layout in `react-app`, topics parsed from TRACKER (chosen)**: no new app, no new dependency, no copy of the topic list to keep in sync; a test fails if the parser and the file disagree. Costs about 12 kB of raw markdown in the bundle (gzip ~4 kB).
- **Hand-written topic data plus a drift test**: rejected; two lists to edit for every status change.
- **Build-time script or Vite plugin emitting JSON**: rejected; more moving parts for the same result at this size.
- **New app `apps/walkthrough` or a page in `lab-hub`**: rejected; breaks rule 1 (no scaffold without a topic) and the hub is JS-free by design (ADR-0005).
- **Router library**: rejected; `#/app/<id>` plus `useSyncExternalStore` is 15 lines and keeps the page linkable.

## Consequences

- Adding a topic or changing a status in TRACKER updates the page on the next build; adding an app is one entry in `walkthrough-data.ts`.
- The TRACKER table format is now an API: the parser reads the "Core modules" and "Special topics" tables. The tests fail if it stops matching.
- Only existing shadcn components are used (badge, button, separator), so the byte-identical UI files across repos (`pnpm consistency`) are untouched.
- Revisit if the walkthrough needs per-app pages with real content (then a router and per-app modules), or if TRACKER grows past about 50 kB.
