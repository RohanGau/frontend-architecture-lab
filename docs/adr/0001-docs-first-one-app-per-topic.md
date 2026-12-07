---
status: accepted
---

# Docs first; one app per topic, created only when that topic starts

This repo exists so curriculum experiments (Astro, TanStack DB + ElectricSQL, Module Federation, Python) never share CI or dependencies with `rohan-fullstack-lab`. It starts with `docs/` only. A topic gets an app under `apps/<topic>` (pnpm workspace) or `python/<topic>` the day its hands-on work begins, sized for that topic alone.

## Considered Options

- **Scaffold every planned app up front** (`astro-faux-spa`, `local-first-sync`, `rsc-patterns`, `perf-lab`): rejected; that is Big Up-Front Design, the anti-pattern the tracker's _Pragmatic Software Architecture_ topic warns about, and the scaffolds would rot before use.
- **Do the experiments inside `rohan-fullstack-lab`**: rejected for sandboxes (new runtimes, Docker services, throwaway PoCs). Accepted for topics whose whole point is improving the real app — see `TRACKER.md`.
- **Python inside the pnpm workspace**: rejected; it has its own toolchain, so it lives in `python/`.

## Consequences

- `TRACKER.md` is the index; every new app or doc must be linked from it.
- Apps are independent: no shared packages until two apps genuinely need the same code.
