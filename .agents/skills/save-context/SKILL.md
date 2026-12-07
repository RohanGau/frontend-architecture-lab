---
name: save-context
description: Saves the session's state into the repo so the next agent or session can continue without asking questions. Updates the handoff, tracker, topic note log, standing answers, ADRs and glossary, then validates. Use at the end of every session, when the user says stop, wrap up, save or pause, after a milestone, or before the context window runs out.
metadata:
  repo: frontend-architecture-lab
---

# Save context

The repo is the memory. Chat history is lost; these files are not. Write facts, not narration.

## Checklist (do every item that applies)

1. **Topic note** (`docs/topics/<slug>.md`), if a topic was worked on:
   - fill **Result** for every step that got evidence;
   - add one line at the top of **Log**: `YYYY-MM-DD: <what happened>; next: <next action>`.
2. **TRACKER** (`docs/TRACKER.md`): status changed? Update the row and its links.
3. **Standing answers** (`docs/agents/PREFERENCES.md`): did the user answer a question or state a preference? Add or edit one line in the right section. This is what stops agents asking again.
4. **Decisions**: was a choice made between real alternatives? Use the `write-adr` skill. Small choices go under **Assumptions** in HANDOFF instead.
5. **Glossary** (`docs/agents/GLOSSARY.md`): did a term get a repo-specific meaning? Add it.
6. **Handoff** (`docs/agents/HANDOFF.md`): overwrite, do not append.
   - **Now**: 3 to 6 bullets of current state.
   - **Next**: ordered, concrete, first item startable without questions.
   - **Waiting on the user**: anything only they can do (production, credentials, observations).
   - **Assumptions made**: decisions you took without asking, so the user can veto them.
   - **Suggested commit**: one conventional commit message covering the uncommitted work.
   - Update the `_Last updated:_` line with the date and a few words.
7. **Validate**: `pnpm format && pnpm check`. Fix what fails.

## Rules

- Keep HANDOFF under 60 lines; move detail into topic notes.
- Never put secrets, tokens or personal data in these files.
- Do not commit or push unless the user asked.
- Tell the user in one or two lines what you saved and what is next.
