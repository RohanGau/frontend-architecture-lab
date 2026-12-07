---
status: accepted
---

# Agent context lives in the repo: AGENTS.md, file-based memory, shared skills

Work in this repo is done with several coding agents across many short sessions (Copilot CLI, Claude Code, Codex, cloud agents). Chat history does not survive a session or a tool switch, so agents kept re-asking the same questions. The drivers are continuity across sessions, one setup for every tool, and no duplicated instructions to drift apart. Decision: the repo itself is the memory, using the open formats every current agent reads.

- `AGENTS.md` is the only instruction file; `CLAUDE.md` contains just `@AGENTS.md`.
- Memory is plain Markdown in `docs/agents/`: `HANDOFF.md` (rolling state, overwritten), `PREFERENCES.md` (standing answers), `GLOSSARY.md`; per-topic memory in `docs/topics/<slug>.md`.
- Skills follow the Agent Skills spec (agentskills.io) in `.agents/skills/`; `.claude/skills` is a symlink to it.
- `scripts/check-agents.mjs` (`pnpm check`) validates skill frontmatter, required memory files and relative links.

## Considered Options

- **AGENTS.md + docs/agents + .agents/skills**: chosen; read by Copilot, Codex, Cursor, Gemini CLI and cloud agents without per-tool copies. Copilot reads `.agents/skills` and `.claude/skills` and keeps the first skill of a given name, so the symlink does not load anything twice.
- **Per-tool files** (`.github/copilot-instructions.md`, `.cursor/rules`, `CLAUDE.md` with full content): rejected; three copies drift, and each tool sees a different truth.
- **Tool-side memory** (Claude memory, Copilot session store, a vector DB or MCP memory server): rejected as the source of truth; not portable across tools, not reviewable in a PR, invisible to the user. Fine as a cache on top.
- **Copy the user's personal skills** (tdd, grill-me, handoff...) into the repo: rejected; they are generic, live in `~/work/skills`, and copies would rot. Repo skills cover only what is specific to this lab.

## Consequences

- Agents must follow the session protocol in `AGENTS.md`; memory is only as good as the last `save-context` run.
- The roadmap is snapshotted in `docs/curriculum/roadmap.txt` so cloud agents can read it; it can go stale against the Google Doc.
- Symlinks need `core.symlinks=true` on Windows checkouts.
- Revisit if a cross-tool memory standard (for example via MCP) becomes widely supported and reviewable.
