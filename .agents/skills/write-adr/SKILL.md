---
name: write-adr
description: Records an architecture decision as a short ADR in docs/adr using the repo's format and numbering. Use when a choice between real alternatives was made or proposed (framework, boundary, data flow, hosting, a curriculum step that asks for an ADR), or when an existing decision is reversed.
metadata:
  repo: frontend-architecture-lab
---

# Write an ADR

## Where

- Decisions about this repo or its experiments: `docs/adr/` here.
- Decisions about production (`rohangautam.dev`, its API, deploys): `rohan-fullstack-lab/docs/adr/`, on a branch, and link it from TRACKER here.

## How

1. Number: next free 4-digit number in the target folder (`ls docs/adr`). Ignore numbers the curriculum suggests.
2. File: `NNNN-<decision-as-short-kebab-phrase>.md`. The title states the decision, not the problem ("Docs first; one app per topic", not "App structure").
3. Copy [assets/adr-template.md](assets/adr-template.md) and fill it. Target 15 to 40 lines.
4. Status: `proposed` until the user (or the evidence) confirms it, then `accepted`. To reverse one, write a new ADR and set the old one to `superseded by NNNN`. Never rewrite an accepted ADR's decision.
5. Link it: from the topic note and, if it closes a curriculum step, from TRACKER's "Decisions already recorded".

## Quality bar

- At least two **Considered Options**, each with the reason it lost. "Do nothing" counts.
- **Consequences** lists what gets harder, not only what gets easier.
- Name the driver or quality attribute that decided it (performance, reversibility, team size, cost).
- If it is the least worst option rather than a good one, say so and say what would change the decision.
