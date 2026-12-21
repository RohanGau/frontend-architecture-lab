# Glossary

Words this repo uses with a specific meaning. Curriculum terms (CRP, INP, Donut component, Riskstorming...) are defined in each topic's glossary in [roadmap.txt](../curriculum/roadmap.txt); add one here only when this repo uses it in a narrower way.

| Term            | Meaning here                                                                                                                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Topic           | One row of `docs/TRACKER.md`: a core module or a special topic from the curriculum.                                                                                                                        |
| Slug            | Kebab-case id of a topic (`dom-depth`, `astro-faux-spa`). Names its note, app folder and branch.                                                                                                           |
| Topic note      | `docs/topics/<slug>.md`: goal, the four steps with evidence, takeaways, log. The memory of one topic.                                                                                                      |
| Hands-on step   | One of the four "Hands-On Practice Task" steps a topic defines. Done means evidence is in the topic note.                                                                                                  |
| Evidence        | A number, trace, screenshot path or diff that proves a claim, with the tool and conditions used.                                                                                                           |
| Driver          | An architectural driver: a requirement, quality attribute or constraint that shapes the design.                                                                                                            |
| Module          | A domain folder `src/modules/<domain>/` inside an app, reachable only through its `index.ts` (modular monolith).                                                                                           |
| Public API      | A module's `index.ts` exports. Everything else in the module is private.                                                                                                                                   |
| Contract        | A generated type or schema shared across repos (OpenAPI types), as opposed to shared source code.                                                                                                          |
| BFF             | Backend-for-frontend route that holds secrets and shapes data for one UI (e.g. Replicate calls).                                                                                                           |
| Lab mount       | The path `/lab/<app>/` a lab Worker serves on `rohangautam.dev`; set in Vite `base`, `assets.base_path`, routes and `_headers` (ADR-0004).                                                                 |
| Lab manifest    | The `"lab": { "title", "topic"? }` field in an app's `package.json`; only apps with it are checked by `check-labs` and published by `lab:deploy` (ADR-0005).                                               |
| Docs site       | `site/`: the Next.js static export served at `/lab/`. Renders `docs/` (topics, notes, ADRs) with a topic tree left, content middle, headings right, and links every live lab (ADR-0010). Not a lab itself. |
| Edge router     | The Cloudflare Worker in `rohan-fullstack-lab/apps/edge-router` that maps paths to Pages projects.                                                                                                         |
| Same-site       | Every `*.rohangautam.dev` origin. Cookies scoped to the parent domain leak across them, so we never set them.                                                                                              |
| Handoff         | `docs/agents/HANDOFF.md`: the rolling "where we are, what is next" note read at the start of each session.                                                                                                 |
| Standing answer | A line in `docs/agents/PREFERENCES.md`: a decided question that agents must not ask again.                                                                                                                 |
