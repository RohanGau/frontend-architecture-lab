---
status: accepted
---

# Git hooks with husky and lint-staged, plus CI on GitHub and GitLab

The lab will hold many independent apps (ADR-0001) and several agents commit to it (ADR-0002). Drivers: broken or unformatted work must not reach `develop`, hooks must stay fast as apps pile up, and the same checks must run in CI on GitHub and GitLab. Decision: three tiers, each running only what the change touches.

- `pre-commit`: `lint-staged` (Prettier on staged files; `check-agents` when docs, agent files or scripts change), then `typecheck` and `lint` in the apps that have staged files.
- `commit-msg`: `scripts/check-commit-msg.mjs` enforces conventional commits (`type(slug): subject`).
- `pre-push`: `pnpm check`, then `typecheck`, `lint`, `test` and `build` in the apps changed since the upstream branch (all apps when there is no upstream or a root file changed).
- CI: `.github/workflows/ci.yml` and `.gitlab-ci.yml` run `pnpm check`, `typecheck`, `lint`, `test`, `build` on every app. Hooks can be skipped with `--no-verify`, CI cannot.

Apps opt in by defining the script names `typecheck`, `lint`, `test`, `build`; missing scripts are skipped.

## Considered Options

- **husky + lint-staged + `scripts/run-affected.mjs`**: chosen; the most common setup, one `prepare` script installs it, and the affected-app runner is about 60 lines with no dependencies.
- **lefthook or simple-git-hooks**: rejected; no real gain for a JS-only repo, and husky is what the other repos use.
- **commitlint**: rejected; it pulls in a config package for one regex. `scripts/check-commit-msg.mjs` has zero dependencies, like `check-agents`.
- **Run every app's tests on every commit**: rejected; cost grows with each app. Tests and builds move to `pre-push` and CI.
- **`pnpm --filter "...[origin/develop]"`**: rejected for staged files, since it compares commits, not the index.

## Consequences

- Python topics (`python/`) are outside the pnpm workspace, so no hook or CI job covers them yet; add one when the first one starts.
- Hook checks run on the working tree, not the index, so a partly staged file can pass while the staged content is not what was checked. CI is the backstop.
- The two CI files must be kept in step by hand. Revisit if one host is dropped, or if `pre-push` gets slow enough that people use `--no-verify` (then move `build` to CI only).
- Agents that commit must use a conventional message and must not use `--no-verify`.
