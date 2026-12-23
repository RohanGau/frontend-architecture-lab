# Conventions

The standard shared by `js-fundamentals`, `data-structure-and-algorithm` and `frontend-architecture-lab`. This file is identical in all three repos; change it in all three together. Repo-specific exceptions are listed at the end.

## Toolchain (same versions everywhere)

| Tool                 | Version                                                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node                 | 24 (`.nvmrc`), `engines.node` >=22.19.0                                                                                                                                               |
| pnpm                 | 10.14.0 (`packageManager`)                                                                                                                                                            |
| TypeScript           | ^5.9.3                                                                                                                                                                                |
| Vite                 | ^8.4.2                                                                                                                                                                                |
| Vitest               | ^5.1.2 (and `@vitest/ui` to match)                                                                                                                                                    |
| @vitejs/plugin-react | ^6.3.1                                                                                                                                                                                |
| @types/node          | ^26.6.11                                                                                                                                                                              |
| Prettier             | ^3.10.3                                                                                                                                                                               |
| Wrangler             | ^4.173.1                                                                                                                                                                              |
| @lhci/cli            | 0.17.0 (pinned)                                                                                                                                                                       |
| React / React DOM    | ^19.3.1                                                                                                                                                                               |
| Tailwind CSS         | ^4.3.5 (with `@tailwindcss/vite`)                                                                                                                                                     |
| shadcn/ui deps       | class-variance-authority ^0.7.1, clsx ^2.1.1, tailwind-merge ^3.7.3, lucide-react ^1.94.0, @radix-ui/react-slot ^1.5.4, @radix-ui/react-tabs ^1.2.6, @radix-ui/react-separator ^1.2.4 |
| Playground           | monaco-editor ^0.58.0, @monaco-editor/react ^4.7.0, esbuild-wasm ^0.28.2, marked ^14.1.4                                                                                              |

Only repos that use a tool carry it. Bump all three together; `data-structure-and-algorithm/package.json` is the reference.

## Scripts

`build` produces the deployable site; `check`, `typecheck`, `test`, `vitals` keep these names. `verify = check + typecheck + test + build` (the LAB adds `lint`). `vitals` runs Lighthouse after a build.

## Hooks (husky)

- `pre-commit`: lint-staged runs Prettier on staged files, plus the repo's own check (tracker, agent docs, lab mounts).
- `commit-msg`: `scripts/check-commit-msg.mjs`, conventional commits.
- `pre-push`: `pnpm verify`.

## CI (GitHub Actions)

Jobs `verify` (10 min), `vitals` (15 min, runs beside `verify`) and `deploy` (10 min, `needs: [verify, vitals]`, only on push to `develop` = stage and `main` = production). Secrets live in the GitHub Environments `stage` and `production`; agents never handle them.

## Root files

- `.gitignore`: shared base (`node_modules/`, `dist/`, `coverage/`, `.DS_Store`, `.env`, `.env.*`, `!.env.example`, `reports/`, `.lighthouseci/`, `.wrangler/`, logs, editor folders) then repo-specific lines under a marker comment.
- `.prettierignore`: shared base then repo-specific lines.
- `.prettierrc`, `.nvmrc`: byte-identical.
- Never commit a `.env` with values; commit `.env.example` only.

## Docs

`AGENTS.md` has the same H2 skeleton in all three: What this repo is, Session protocol, Decide don't ask, Layout, Commands, Quality gates, Non-negotiable rules, Coding standards, Skills in this repo, Writing style. Content under each heading is repo-specific; the "Ecosystem: one of four repos" bullet is identical up to "This repo is", and links the sibling repos on GitHub.

Also in each repo: `docs/TRACKER.md` (with a "## Decisions (shared index)" section linking the tooling, deploy, Web Vitals and playground shell ADRs of each repo, no renumbering), `docs/agents/{HANDOFF,PREFERENCES,GLOSSARY}.md`, `docs/adr/` (own numbering).

Skills: `save-context` in all three, plus one `start-<x>` for the repo's unit of work: `start-topic` in `js-fundamentals` and `frontend-architecture-lab` (a topic), `start-problem` in `data-structure-and-algorithm` (a problem; the DSA unit is a problem, so the name differs on purpose).

`scripts/check-agents.mjs` is byte-identical in all three (skills spec, memory files, links, every ADR indexed in TRACKER, sibling ADR links). Repo-specific checks live in `scripts/check-agents.local.mjs`.

## UI library

Every browser UI (LAB `apps/react-app`, DSA playground, JS playground) uses the same shadcn/ui setup: style `new-york`, base colour `neutral`, Tailwind 4, Radix primitives, `cva`, `lucide-react`. Components are copied in, not installed, so the files are byte-identical across repos and checked by `pnpm consistency`:

- `lib/utils.ts` (`cn`), `components/ui/*.tsx` and `styles/theme.css` (neutral oklch tokens, light `:root` and `.dark`, plus `--success`).
- They live under the UI source root, which `@/` points to: `apps/react-app/src` (LAB), `playground/src` (DSA), `playground` (JS). Add `@` to the Vite `resolve.alias` and to tsconfig `paths`.
- `components.json` is the shadcn CLI config and differs only in the `css` path. Add components with `pnpm dlx shadcn@latest add <name>` in one repo, then copy the new file into the other two.
- Playgrounds are dark-only (`<html class="dark">` set statically, no inline script because of CSP); `react-app` stays light. Hand-written CSS is allowed for layout and content only, inside `@layer components`, using theme tokens; no global `button`/`input` rules.
- `rohan-fullstack-lab` keeps its own production theme and MUI admin; it is not part of this standard.

## Playground shell

The JS and DSA playgrounds share one shell ([data-structure-and-algorithm ADR-0004](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0004-shared-playground-shell.md)). It lives in `shell/` under the UI root (`playground/src/shell` in DSA, the reference; `playground/shell` in JS), is copied byte-identical and is checked by `pnpm consistency`. The LAB has no playground.

- A unit is a folder of source files (a DSA problem, a JS topic). The sidebar lists units by group, ordered and badged from `docs/TRACKER.md`; a Files toggle shows the raw tree.
- Sections, always in this order: Overview, Code, Run, Tests, Approach, Visualizer. URL: `#/<unit-id>/<section>`.
- Monaco loads only when the Code tab opens. Run and Tests bundle with esbuild-wasm and run in a Web Worker, so the static site runs edited code under the production CSP (`'wasm-unsafe-eval'`, `worker-src 'self' blob:`).
- Each repo keeps a thin adapter (`App.tsx`, `api.ts`, `fsPlugin`) for its listing, run entry and extras. Change the shell in DSA, run its tests, then copy the folder: `rm -rf <js>/playground/shell && cp -R <dsa>/playground/src/shell <js>/playground/shell`.

## Consistency check

`pnpm consistency` in `frontend-architecture-lab` (`scripts/check-consistency.mjs`) diffs the shared files across the three repos (`.nvmrc`, `.prettierrc`, hooks, ignore-file base blocks, CI job layout, tool versions, the shared UI files, the playground shell (JS and DSA only), the brand icons (`shared/brand/` in LAB, `playground/public/` in JS and DSA, compared as bytes), `check-agents.mjs`, `AGENTS.md` skeleton, this file) and exits 1 on drift. It needs the repos side by side, so it is not part of `verify`. CI runs it in the `consistency` job of every `ci.yml` (siblings at `develop`, this repo at the commit under test); the job is not required and `deploy` does not wait for it, because a shared change lands one repo at a time. A red `consistency` run means "port this change to the siblings". Run it locally after changing anything listed here. Its `EXCEPTIONS` table mirrors the exceptions below.

## Teaching minimum per item

Tests, an approach note (what, why, complexity and trade-offs, pitfalls) and a visualizer where it helps.

## Exceptions in this repo

- Workspace: versions live in the `pnpm-workspace.yaml` catalog (vitest, wrangler, typescript, eslint) and per app; `verify` also runs `lint`.
- `pre-push` runs `pnpm check` plus `typecheck lint test build` only in the apps changed since upstream (`scripts/run-affected.mjs`, ADR-0003) instead of `pnpm verify`; CI `verify` runs everything.
- A second CI file, `.gitlab-ci.yml`, exists and is kept in step by hand (ADR-0003); only GitHub deploys.
- `deploy` runs the gated `pnpm lab:deploy`, not a single `wrangler deploy`.
- `pre-commit` and `lint-staged.config.mjs` also run `run-affected.mjs --staged typecheck lint` and `check-labs` (lab mounts); the Prettier entry is shared.
