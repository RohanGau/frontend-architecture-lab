---
name: c4-diagram
description: Draws or updates C4 architecture diagrams as Mermaid code (context, container, component, plus sequence diagrams for flows) and keeps them in sync with the code. Use for the C4 and pragmatic-architecture topics, riskstorming, or whenever a change adds, removes or rewires a system, container or module.
metadata:
  repo: frontend-architecture-lab
---

# C4 diagrams as code

## Files

- `docs/architecture.mmd`: L1 context and L2 containers of the whole `rohangautam.dev` ecosystem. One file, keep it current.
- `docs/c4/<container>-components.mmd`: L3 for one container (e.g. `web-components.mmd` for `rohan-fullstack-lab/apps/web`). Create the folder when the first L3 is drawn.
- `docs/c4/<flow>-sequence.mmd`: dynamic view of one important flow (login, booking, image generation).
- Skip L4 (code). The code is the L4 diagram.

## Syntax

Mermaid's C4 dialect, matching the existing file:

- Start with `%%` comments saying the level, scope and the ADR it reflects.
- `C4Context`, `C4Container` or `C4Component`, then `title`.
- Elements: `Person`, `System`, `System_Ext`, `Container`, `ContainerDb`, `ContainerQueue`, `Component`, grouped with `System_Boundary` / `Container_Boundary`.
- Every element gets a technology and a one-line responsibility. Every `Rel` gets a verb and a protocol: `Rel(web, api, "Reads posts", "HTTPS/JSON")`.
- Flows use `sequenceDiagram`, not C4 dynamic diagrams (better rendering).

## Rules

1. Draw what exists; mark planned things in the label (`(planned)`) instead of mixing them in silently.
2. One diagram answers one question for one audience. Over about 15 boxes, split it.
3. L3 components map to real modules: a component box is a `src/modules/<domain>` folder or a route group, named the same.
4. When code changes a box or arrow, update the diagram in the same change.

## Validate

Render once before finishing; a diagram that does not parse is worse than none:

```bash
npx -y @mermaid-js/mermaid-cli -i docs/architecture.mmd -o /tmp/architecture.svg
```

If Chromium cannot be downloaded, paste the file into https://mermaid.live and say so in HANDOFF.
