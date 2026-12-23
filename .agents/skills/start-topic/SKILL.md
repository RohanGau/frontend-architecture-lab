---
name: start-topic
description: Starts or resumes one curriculum topic from docs/TRACKER.md. Reads its section of the roadmap, creates the topic note (and the app, only if TRACKER says the work lives in this repo), and marks it in progress. Use when the user names a topic or module, says "next topic", or asks to continue learning work.
metadata:
  repo: frontend-architecture-lab
---

# Start or resume a topic

## 1. Pick the topic

- If the user named one, match it to a TRACKER row (fuzzy match on the title is fine).
- If they said "next", take item 1 of **Next** in `docs/agents/HANDOFF.md`; if empty, the first `in progress` row, else the first `todo` row in TRACKER order.
- Choose the slug: the one registered for that row in `site/src/modules/content/topics.ts` (the docs site builds `/lab/docs/topics/<slug>/` from `docs/topics/<slug>.md`). For a new TRACKER row, add it there: the app name in the "Lives in" column if there is one (`astro-faux-spa`), else a short kebab-case name (`dom-depth`, `pragmatic-architecture`).

## 2. Resume if it exists

If `docs/topics/<slug>.md` exists, read it, continue from the first step without evidence, and skip to step 5. Do not recreate anything.

## 3. Read the curriculum

Find the topic in `docs/curriculum/roadmap.txt` (search for `Special Topic: <title>` or `Module <n>:`). Read **What This Topic Covers**, **Key Terminology Glossary** and the four **Hands-On Practice Task** steps.

## 4. Create the note (and maybe the app)

- Copy [assets/topic-note.md](assets/topic-note.md) to `docs/topics/<slug>.md` and fill it: goal in one sentence, where the work lives, the four steps adapted to the real target (name actual files, routes and commands), and for each step who does it (`Agent` or `You`).
- Only if TRACKER says the work lives **here**: create `apps/<slug>` (pnpm workspace, TypeScript strict, Vitest, `src/modules/` layout from the `module-boundaries` skill) or `python/<slug>`. Install only what step 1 needs.
- If the work lives in `rohan-fullstack-lab`: do not touch its `develop`/`main`; create or use branch `topic/<slug>` there and say so in the note.

## 5. Update the index

- TRACKER: set the row status to `in progress` and link the note, e.g. `in progress ([note](topics/<slug>.md))`.
- HANDOFF: put this topic's next step at the top of **Next**.

## 6. Do the work

Work through the steps in order. For each one, record evidence in the note before moving on (see the `perf-audit` skill for anything measured). Steps marked `You` get exact instructions and a blank **Result** for the user to fill; prepare everything they need first.

## Done when

All four steps have evidence, **Takeaways** has 3 to 5 lines in the user's own terms, the `staff-review` skill has been run on the note, and TRACKER says `done` with links. Then run `save-context`.
