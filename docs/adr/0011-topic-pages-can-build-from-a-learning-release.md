---
status: accepted
---

# Topic pages can build from a Learning release in rohan-fullstack-lab

The owner moved learning content into one Learning module in `rohan-fullstack-lab` (its ADR-0005, 2026-12-25): titles, order, progress, notes and the curriculum are edited in the admin panel and published as numbered, unchangeable releases (JSON in R2). Code, labs, ADRs and agent docs stay in git. This site must read topic pages from a release without slowing pages down or depending on the API at request time. Drivers: Web Vitals budgets (ADR-0007), static export (ADR-0010), a deploy must never half-switch sources silently.

## Considered Options

- **Download the release at build time, behind an environment variable (chosen)**: `site/scripts/fetch-learning-release.mjs` fetches `/api/v1/learning/tracks/architecture/releases/current`, checks the body against its sha256 ETag and writes `site/.learning/architecture.json`; `LEARNING_RELEASE_FILE` points the content module at it. Pages stay static; a publish goes live after one CI run.
- **Browsers call the API**: rejected; the API can sleep when idle, sends `no-store`, and the pages would need client JS for content they have at build time.
- **Commit release JSON into this repo**: rejected; the API would need write access to the repo, and every publish becomes a commit to review.

## Consequences

- `site/src/modules/content/release.ts` turns a release into the same inputs the file parsers give (TRACKER row, curriculum Markdown, subtitle, note). The curriculum is rebuilt into roadmap lines and rendered by the same `roadmap.ts`, so a release made from the current files gives identical pages (checked on 2026-12-25: all 25 topics, nav and home equal). Unset `LEARNING_RELEASE_FILE` keeps building from `docs/`, as before.
- CI: the `learning-release` job fetches the release once, only when the GitHub Environment has the variable `LEARNING_USE_RELEASE` set to `true` (the API is `LEARNING_API_URL`), retrying while the API wakes; `verify`, `vitals` and `deploy` build from that same file, so the deployed site is the one that was tested and measured. A failed fetch or a wrong checksum stops the run, so nothing falls back to stale files once an environment has switched. On publish and rollback the API starts `ci.yml` with `workflow_dispatch` (input `learning`) on `main` from the production API and on `develop` from the stage API; the token needs only Actions read and write.
- Release order and groups replace `topics.ts` and TRACKER for the topic list and nav while switched. Until the old files are removed (the plan's last step), the Tracker doc page and the "source" links still read `docs/`; edit content in one place only.
- Practice-step evidence and `done` are in the release but not shown yet.
- Amends ADR-0010 (where topic content comes from).
