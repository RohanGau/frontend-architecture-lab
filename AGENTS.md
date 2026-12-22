# AGENTS.md

Instructions for any coding agent (Copilot, Claude Code, Codex, Cursor, Gemini) working in this repo. This file is the single source of truth; `CLAUDE.md` only imports it. Humans start at [README.md](README.md).

## What this repo is

The hands-on workbench for Rohan's _Frontend Architecture: Learning Roadmap & Practice Tracker_ (8 core modules, 17 special topics). Its goal is **learning by building and measuring**, so every piece of work ends with written evidence and a takeaway, not just code.

- Curriculum (read-only snapshot): [docs/curriculum/roadmap.txt](docs/curriculum/roadmap.txt). Each topic has a glossary and four "Hands-On Practice Task" steps.
- Where each topic's work lives, and its status: [docs/TRACKER.md](docs/TRACKER.md).
- Ecosystem: one of four repos in `~/work`: [rohan-fullstack-lab](https://github.com/RohanGau/rohan-fullstack-lab) (production), [js-fundamentals](https://github.com/RohanGau/js-fundamentals) (pure JS, `rohangautam.dev/js/`), [data-structure-and-algorithm](https://github.com/RohanGau/data-structure-and-algorithm) (DSA, `rohangautam.dev/dsa/`), [frontend-architecture-lab](https://github.com/RohanGau/frontend-architecture-lab) (labs, `rohangautam.dev/lab/`). This repo is the labs: topic notes, evidence and small apps (topology: `rohan-fullstack-lab/docs/adr/0002`). Shared ADR index: [docs/TRACKER.md](docs/TRACKER.md#decisions-shared-index).

## Session protocol (do this every time)

**Start:** read these before doing anything else, in order. They exist so you do not have to ask the user what was going on.

1. [docs/agents/HANDOFF.md](docs/agents/HANDOFF.md): where the last session stopped and what is next.
2. [docs/agents/PREFERENCES.md](docs/agents/PREFERENCES.md): standing answers to questions already asked. Never re-ask one of these.
3. [docs/TRACKER.md](docs/TRACKER.md), then the topic note in `docs/topics/<slug>.md` if the task is about a topic.

**End:** before you finish, when the user says stop or wrap up, or after any milestone, run the `save-context` skill. If your harness has no skills, follow [.agents/skills/save-context/SKILL.md](.agents/skills/save-context/SKILL.md) by hand.

## Decide, don't ask

Default to acting. When something is ambiguous, check PREFERENCES, the ADRs and the topic note; if still open, pick the option that is smallest and easiest to reverse, write it under **Assumptions** in HANDOFF, and continue.

Ask the user only when the action is:

- destructive or hard to reverse (deleting work, rewriting history, force-push);
- touching production: `rohan-fullstack-lab` branches `develop`/`main`, Cloudflare/Fly deploys, DNS, secrets. In this repo a push to `develop` deploys stage and a merge to `main` deploys production (ADR-0006);
- spending money or needing credentials you do not have;
- a step the curriculum says the user must observe themselves (a DevTools recording, a design session). Prepare everything, then leave a clear "**You:**" instruction in the topic note.

When the user answers a question, record the answer in PREFERENCES so nobody asks it again.

## Layout

```
AGENTS.md            # this file (canonical); CLAUDE.md imports it
.agents/skills/      # project skills (Agent Skills spec); .claude/skills is a symlink to it
docs/
  agents/            # memory: HANDOFF, PREFERENCES, GLOSSARY
  curriculum/        # roadmap snapshot (read-only)
  topics/            # one learning note per started topic (created by start-topic)
  adr/               # decisions about this repo and its experiments
  TRACKER.md         # topic index and status
  architecture.mmd   # C4 L1-L2 of the ecosystem
site/                # Next.js docs site at /lab/: renders docs/ and links every lab (ADR-0010)
apps/<slug>/         # one pnpm workspace app per topic, created only when the topic starts
python/<slug>/       # non-JS topics, outside the pnpm workspace
scripts/             # repo tooling (check-agents, check-labs, lab-deploy, smoke, run-affected)
```

## Commands

```bash
pnpm install
pnpm test           # every app's `test` script
pnpm format         # prettier --write .
pnpm check          # prettier --check + check-agents (skills, links, memory) + check-labs (lab mounts)
pnpm lab:deploy --stage|--prod [--dry-run]   # gated deploy of every lab app, then the /lab docs site
pnpm verify         # check + typecheck + lint + test + build across every app (what CI runs)
pnpm smoke --stage|--prod [--dry-run]       # curl the docs site and every lab on the live host; CI runs it after deploy
pnpm vitals         # after build: Lighthouse CI budgets (LCP, CLS, TBT, perf, a11y) on /lab/ and every lab; CI runs it
```

Run `pnpm verify` before you finish. The docs site runs with `pnpm --filter lab-site dev` (http://localhost:5180/lab/); it reads `docs/` at build time, so a new note or ADR shows up without code changes. A topic app adds its own `dev`, `build`, `test` scripts and is run with `pnpm --filter <slug> <script>`. To be covered by hooks and CI, an app names its scripts `typecheck`, `lint`, `test`, `build` (missing ones are skipped). Every lab must pass `pnpm vitals` ([ADR-0007](docs/adr/0007-web-vitals-budgets-gate-every-lab.md)); run it when a change touches what a page loads.

## Quality gates

Git hooks (husky, [ADR-0003](docs/adr/0003-git-hooks-and-ci.md)): `pre-commit` formats staged files and runs `typecheck` + `lint` in touched apps; `commit-msg` requires a conventional commit (`type(slug): subject`); `pre-push` runs `pnpm check` plus `typecheck`, `lint`, `test`, `build` in changed apps. Never bypass with `--no-verify`. CI is the same set on GitHub Actions (`.github/workflows/ci.yml`) and GitLab CI (`.gitlab-ci.yml`); change both together. Both also run a non-blocking `consistency` job: the cross-repo check with the siblings at `develop` ([docs/CONVENTIONS.md](docs/CONVENTIONS.md#consistency-check)); red means a shared change must be ported to the siblings. Only GitHub deploys: its `deploy` job runs `pnpm lab:deploy` after `verify` on `develop` (stage) and `main` (production) ([ADR-0006](docs/adr/0006-deploy-from-ci-by-branch.md)).

## Non-negotiable rules

1. **Docs first; an app only when its topic starts** ([ADR-0001](docs/adr/0001-docs-first-one-app-per-topic.md)). No empty scaffolds, no shared packages until two apps need the same code.
2. **Work goes where TRACKER says.** If a topic lives in `rohan-fullstack-lab`, do the code there on a branch, but its learning note and status still live here.
3. **Contracts, not source.** Talk to production through its OpenAPI types (`openapi-typescript`); never import code from another repo.
4. **Same-site hygiene.** Labs share `rohangautam.dev`: never set `Domain=.rohangautam.dev` cookies; secrets stay server-side in a BFF route.
5. **Labs live at `/lab/<app>/`, same origin as production** ([ADR-0004](docs/adr/0004-labs-mount-under-lab-path.md)). Each app keeps Vite/Astro `base`, `wrangler.toml` `assets.base_path` and `_headers` paths on `/lab/<app>/`, and declares its own zone route. Prefix storage keys `lab:<app>:`; scope Service Workers to `/lab/<app>/`. Never edit the production edge-router to add a lab. An app is published only with a `"lab": { "title" }` field in its `package.json`; `check-labs` enforces the mount, and `pnpm lab:deploy` deploys it and lists it on the `/lab/` hub only if its checks pass ([ADR-0005](docs/adr/0005-lab-hub-and-gated-manual-deploy.md)). `lab:deploy` is the normal path; per-app `deploy:stage`/`deploy:prod` skip lint and tests and do not update the hub, so use them only for a one-app hotfix.
6. **Evidence over claims.** Any performance, size or accessibility claim needs before and after numbers, the tool used, and the conditions, recorded in the topic note.
7. **No commits or pushes unless asked.** Finish with a suggested conventional commit message in HANDOFF.

## Coding standards

- **TypeScript** `strict: true` plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `noImplicitReturns` and `verbatimModuleSyntax`, ESM only, no `any` (use `unknown` and narrow). Every app's `tsconfig.json` extends the root `tsconfig.base.json` and adds only its own `lib`, `jsx` and `types`. Prettier config in `.prettierrc` is the only formatter.
- **Dependencies:** a dev tool used by two or more apps gets one version in the `catalog:` of `pnpm-workspace.yaml`, and apps reference it as `"catalog:"`. Node version: `.nvmrc` (CI reads it). Worker binding types come from `wrangler types`, not `@cloudflare/workers-types`.
- **Modular monolith inside each app:** `src/modules/<domain>/` with one public `index.ts`; other modules import only that file; no cycles. Enforced with dependency-cruiser: `pnpm lint` in `site/` runs `lint:deps` (config `.dependency-cruiser.cjs`); copy both into any new app that has `src/modules/` (skill: `module-boundaries`).
- **State:** server state in a query cache (TanStack Query/DB), UI state local to the component that owns it; lift only when two siblings need it. No global store by default.
- **Components:** composition over configuration (children/slots, compound components) instead of boolean-prop explosions. React Server Components by default where available; push `'use client'` to small leaves ("donut" pattern).
- **Edges:** wrap every external system (HTTP API, storage, AI provider) in one adapter module so it can be faked in tests (ports and adapters).
- **Tests:** Vitest for TS, Playwright for browser flows, `unittest` for Python. Test a module through its public `index.ts`, not its internals.
- **Accessibility and performance are part of done:** semantic HTML, labelled inputs, keyboard path; no new long task over 50 ms without a note explaining why.
- **Small and reversible:** prefer the least worst option that can be undone; record the trade-off in an ADR when an alternative was seriously considered.

## Skills in this repo

| Skill                                                          | Use when                                                         |
| -------------------------------------------------------------- | ---------------------------------------------------------------- |
| [start-topic](.agents/skills/start-topic/SKILL.md)             | Beginning or resuming a curriculum topic                         |
| [save-context](.agents/skills/save-context/SKILL.md)           | Ending a session or after a milestone                            |
| [write-adr](.agents/skills/write-adr/SKILL.md)                 | A decision with real alternatives was made                       |
| [c4-diagram](.agents/skills/c4-diagram/SKILL.md)               | Drawing or updating architecture diagrams                        |
| [module-boundaries](.agents/skills/module-boundaries/SKILL.md) | Creating an app or module, or enforcing import rules             |
| [perf-audit](.agents/skills/perf-audit/SKILL.md)               | Measuring DOM depth, Core Web Vitals, bundle size, Lighthouse    |
| [staff-review](.agents/skills/staff-review/SKILL.md)           | Reviewing a topic's output, a design or a proposal before "done" |

## Writing style

Short sentences, concrete nouns, numbers over adjectives. No marketing words. Relative links for files in this repo. No em-dashes; use a comma, colon or a new sentence.
