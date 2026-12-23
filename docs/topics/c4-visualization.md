# Visualizing frontend architecture (C4)

- **Slug:** `c4-visualization`
- **Curriculum:** `docs/curriculum/roadmap.txt`, section "Special Topic: Visualizing Frontend Architecture (Adapting the C4 Model)"
- **Work lives in:** [architecture.mmd](../architecture.mmd) here (L1-L2); L3 for `apps/lab-hub` here; L3-L4 for `rohan-fullstack-lab/apps/web` on branch `topic/c4-visualization` (not created yet)
- **Status:** in progress

## Goal

Explain a frontend system at four zoom levels, and keep each diagram checked against the real import graph instead of memory.

## Steps

### 1. Draw C4 Levels 1 and 2 as code (Agent)

**Result:** [architecture.mmd](../architecture.mmd), Mermaid `C4Container`, 52 lines, every `Rel` labelled. Containers include edge-router, `apps/web`, admin, labs, `lab-hub`, `/dsa/`, API, queue, email worker, R2, MongoDB, Redis, and external Google, GitHub Actions, Resend. Not yet rendered and eyeballed by the user.

### 2. Map Level 3 modules (Agent, `apps/lab-hub` done; `apps/web` open)

Boundary kind is decided per app. `apps/lab-hub` is domain-driven (it has one route family, so route-driven splitting would give nothing).

**Result:** Real import graph from `pnpm --filter lab-hub exec depcruise src --output-type text` (dependency-cruiser, 2026-12-20):

```mermaid
flowchart LR
  worker["worker.ts (entry)"] --> catalog["modules/catalog"]
  worker --> docs["modules/docs"]
  worker --> page["modules/page"]
```

`docs/index.ts` re-exports `docs.gen.ts` (generated from `docs/` by `scripts/gen-docs.mjs`) and `parse.ts`. The `only-public-api` and `no-circular` rules pass: 10 modules, 12 dependencies cruised. Proof the rule bites: a deliberate `modules/page/bad.ts` importing `modules/docs/parse.ts` failed with `error only-public-api` (11 modules, 13 dependencies), then was removed. For `apps/web` the L3 map is not started.

### 3. Build a Level 4 UI hierarchy tree (You pick the module, Agent drafts)

**Result:** Not started. Needs a module in `rohan-fullstack-lab/apps/web` chosen by the user.

### 4. Prototype `useOptimistic` or View Transitions (Agent)

**Result:** Not started. The `apps/astro-faux-spa` topic covers View Transitions; `useOptimistic` has no target app yet.

## Waiting on the user

- Look at the rendered [architecture.mmd](../architecture.mmd) and say what is wrong or missing.
- Choose the module for the L4 tree.

## Takeaways

_Fill in after step 4._

## Log

- 2026-12-20: note created; L3 for lab-hub recorded from dependency-cruiser; next: L3 for `apps/web` on a `topic/c4-visualization` branch.
- 2026-12-21: `apps/lab-hub` replaced by the `site/` docs site ([ADR-0010](../adr/0010-lab-docs-site-is-a-next-static-export.md)); the lab-hub L3 above is history. `site/` has modules `content`, `docs-ui`, `seo` and is the next L3 candidate (`pnpm --filter lab-site lint:deps`).
