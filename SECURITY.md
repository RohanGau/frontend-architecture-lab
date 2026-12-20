# Security policy

## Reporting a vulnerability

Use GitHub's private vulnerability reporting: Security tab, then "Report a vulnerability". Do not open a public issue. Expect a first reply within 7 days.

## Scope

This is a personal learning repo that deploys static sites to `rohangautam.dev`. It holds no user data. Secrets live only in GitHub Environments (`stage`, `production`); none belong in the repo.

## Guardrails in place

- Secret scanning and push protection on GitHub; `.env*` is git-ignored.
- CI actions are pinned to commit SHAs; the workflow token is read-only; checkout does not persist credentials.
- `pnpm audit --audit-level=high` blocks CI; Dependabot opens weekly update PRs.
- `main` needs a green `verify` and a pull request; no force pushes.
