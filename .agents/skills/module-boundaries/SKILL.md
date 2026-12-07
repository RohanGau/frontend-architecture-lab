---
name: module-boundaries
description: Lays out an app as a modular monolith (src/modules/<domain> with one public index.ts each) and enforces the import rules with dependency-cruiser. Use when creating a new app under apps/, adding or splitting a module, reviewing imports, or working on the modular-monoliths topic.
metadata:
  repo: frontend-architecture-lab
---

# Module boundaries

## Layout

```
apps/<slug>/
  src/
    modules/
      <domain>/          # e.g. gallery, generation, auth
        index.ts         # public API: the only file other modules may import
        <internal files> # components, hooks, adapters, tests
    shared/              # framework glue with no domain logic (ui primitives, config)
    app/ or pages/       # routes/entry points; compose modules, hold no business logic
  .dependency-cruiser.cjs
```

## Rules

1. Another module may import `modules/<domain>/index.ts` and nothing deeper.
2. No circular dependencies between modules.
3. `shared/` never imports from `modules/`.
4. Modules talk to external systems through an adapter inside the module (`<domain>/api.ts`), never `fetch` from components.
5. Export types and functions, not mutable state. Keep `index.ts` small; if it grows past about 15 exports, the module is probably two modules.
6. Split a module when two parts change for different reasons; merge two when every change touches both.

## Enforce

1. `pnpm --filter <slug> add -D dependency-cruiser typescript@6`. dependency-cruiser 18 cannot parse with TypeScript 7.0 (the native port lacks the JS API it needs) and silently cruises 0 modules; if the app compiles with TS 7, keep `typescript@6` for the cruiser anyway and check the output says "N modules cruised" with N above 0.
2. Copy [assets/dependency-cruiser.cjs](assets/dependency-cruiser.cjs) to `apps/<slug>/.dependency-cruiser.cjs`.
3. Add scripts to the app's `package.json`:
   ```json
   "lint:deps": "depcruise src --config .dependency-cruiser.cjs",
   "graph:deps": "depcruise src --config .dependency-cruiser.cjs --output-type mermaid"
   ```
4. Prove the rule works: add a deliberate deep import, see `lint:deps` fail, remove it. Record that in the topic note.

The `graph:deps` output is a Mermaid graph; use it to check the L3 C4 diagram against reality (`c4-diagram` skill).
