# frontend-architecture-lab

Hands-on workbench for the **Frontend Architecture: Learning Roadmap & Practice Tracker**. Experiments live here so they never touch the production repo; real decisions about production go to `rohan-fullstack-lab/docs/adr`.

Place in the ecosystem: [`rohan-fullstack-lab/docs/adr/0002`](https://github.com/RohanGau/rohan-fullstack-lab/blob/develop/docs/adr/0002-multi-repo-verticals-composed-at-the-edge.md), amended by [`docs/adr/0004`](docs/adr/0004-labs-mount-under-lab-path.md): each app here deploys as its own Cloudflare Worker at `rohangautam.dev/lab/<app>/`, claiming its own zone route, so adding a lab never touches the production repo.

## Layout

```
AGENTS.md           # instructions for coding agents (CLAUDE.md imports it)
.agents/skills/     # repo skills: start-topic, save-context, write-adr, c4-diagram, ...
.husky/             # git hooks: pre-commit, commit-msg, pre-push (ADR-0003)
.github/workflows/  # CI on GitHub Actions; deploys develop → stage, main → production (ADR-0006)
.gitlab-ci.yml      # same CI on GitLab; keep both in step
scripts/            # repo tooling: check-agents, check-labs, lab-deploy, setup-github, check-commit-msg, run-affected
pnpm-workspace.yaml # workspace globs + catalog (one version of each shared dev tool)
tsconfig.base.json  # strict TypeScript settings every app extends
.nvmrc              # Node version for local and CI (GitLab image node:24 must match)
docs/
  TRACKER.md        # every topic → where its hands-on work lives, and its status
  architecture.mmd  # C4 Level 1–2 of the rohangautam.dev ecosystem
  adr/              # decisions about this repo and its experiments
  agents/           # agent memory: HANDOFF (where we are), PREFERENCES (standing answers), GLOSSARY
  curriculum/       # snapshot of the roadmap doc
  topics/           # one learning note per started topic
apps/               # one pnpm workspace app per topic, added when the topic starts
  react-app/        # Baseline Vite + React 19 Worker: reference practice app (see its README)
  lab-hub/          # Worker owning /lab: the walkthrough of every app (React SPA from assets) and the /lab 404 (ADR-0005, 0010)
python/             # non-JS topics (Web Browser Engineering); outside the pnpm workspace
```

## Rules

1. **Add an app only when you start its topic.** No empty scaffolds (see `docs/adr/0001`).
2. **Each app is a modular monolith**: domain folders, one public `index.ts` per module, boundary lint rules.
3. **Talk to production only through contracts**: generate API types from the API's OpenAPI spec (`apps/api/src/swagger`); never import source from another repo. The API serves it only as Swagger UI at `/api-docs` today, so expose a JSON route (e.g. `/api-docs.json`) before the first lab needs typed calls.
4. **Same-site hygiene**: labs share `rohangautam.dev` with production. Never set cookies with `Domain=.rohangautam.dev`, and keep secrets (e.g. `REPLICATE_API_TOKEN`) server-side in a BFF route.
5. **Make every app hook- and CI-ready**: give it `typecheck`, `lint`, `test` and `build` scripts. Hooks and CI pick it up with no further config.

## Commands

```bash
pnpm install
pnpm test     # runs `test` in every app that defines one
pnpm format
pnpm check    # prettier --check + agent-context validation (skills spec, links)
pnpm verify   # check + typecheck + lint + test + build in every app (what CI runs)
pnpm vitals   # after build: Lighthouse mobile, median of 3, Core Web Vitals budgets for /lab/ and every lab (ADR-0007)
```

`pnpm install` also installs the git hooks (husky): pre-commit formats staged files and runs typecheck and lint in the apps you touched, commit-msg enforces conventional commits, pre-push runs tests and builds for changed apps. CI runs the same on GitHub Actions and GitLab CI. See [`docs/adr/0003`](docs/adr/0003-git-hooks-and-ci.md).

## Working with agents

Any agent (Copilot, Claude Code, Codex, Cursor) reads [`AGENTS.md`](AGENTS.md): it starts from [`docs/agents/HANDOFF.md`](docs/agents/HANDOFF.md), never re-asks anything in [`PREFERENCES.md`](docs/agents/PREFERENCES.md), and ends each session with the `save-context` skill. Typical prompts:

- "next topic" or "start the DOM depth topic" → `start-topic`
- "save context" / "wrap up" → `save-context`
- "review this" → `staff-review`

Why it is set up this way: [`docs/adr/0002`](docs/adr/0002-agent-context-lives-in-the-repo.md).
