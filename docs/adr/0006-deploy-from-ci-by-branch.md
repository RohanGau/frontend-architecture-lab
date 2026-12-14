---
status: accepted
---

# Deploy from GitHub Actions by branch: develop to stage, main to production

Amends ADR-0005, which kept deploys manual. Drivers: the owner wants deploys automated (2026-12-14); production must only change through a reviewed, green path; the Cloudflare token must not be usable from any other branch or from pull requests.

- **Trigger:** the `deploy` job in `.github/workflows/ci.yml` runs on push to `develop` (`pnpm lab:deploy --stage`) or `main` (`--prod`), only after `verify` passes. It runs the same gated script as a manual deploy, so an app whose checks fail is skipped and the job goes red.
- **Secrets:** `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` live in GitHub Environments `stage` (deployable only from `develop`) and `production` (only from `main`). Pull requests never see them.
- **Token scope:** a custom Cloudflare API token with Account → Workers Scripts: Edit and Zone `rohangautam.dev` → Workers Routes: Edit. Nothing else.
- **Branch protection** (`scripts/setup-github.sh`): `main` needs a pull request and a green `verify` check, admins included, no force-push or deletion. `develop` blocks force-push and deletion only; direct pushes stay allowed, with hooks and CI as the gate.
- PR runs of CI are cancelled when superseded; push runs are not, so a deploy never stops halfway.

## Considered Options

- **Push to branch deploys (chosen)**: same model as `rohan-fullstack-lab`; promotion to production is a pull request from `develop` to `main`.
- **Stage automatic, production behind an Environment reviewer**: rejected for now; with one owner the pull request to `main` is already the approval.
- **Manual `workflow_dispatch` only**: rejected; still a manual step.
- **Keep deploys local (ADR-0005)**: rejected by the owner; easy to forget and tied to one laptop's login.

## Consequences

- Pushing to `develop` deploys stage and merging to `main` deploys production. Agents must treat a push to either as a deploy (AGENTS.md).
- `pnpm lab:deploy` still works locally with `wrangler login` for hotfixes and dry runs.
- GitLab CI only verifies; it never deploys and holds no secret.
- Rotating the token: create a new one, update both Environments, revoke the old one.
