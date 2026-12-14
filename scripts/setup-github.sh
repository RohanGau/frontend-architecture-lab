#!/usr/bin/env bash
# One-time GitHub setup for ADR-0006. Needs `gh auth login` with admin rights on the repo.
# Idempotent: re-running it re-applies the same settings. Secrets are set separately by the owner.
set -euo pipefail
REPO="${REPO:-RohanGau/frontend-architecture-lab}"

echo "Environments: stage (develop only), production (main only)"
for pair in stage:develop production:main; do
  env="${pair%%:*}" branch="${pair##*:}"
  gh api -X PUT "repos/$REPO/environments/$env" --silent \
    --input - <<<'{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}'
  existing=$(gh api "repos/$REPO/environments/$env/deployment-branch-policies" --jq '.branch_policies[].name')
  grep -qx "$branch" <<<"$existing" ||
    gh api -X POST "repos/$REPO/environments/$env/deployment-branch-policies" --silent -f name="$branch" -f type=branch
done

echo "main: pull request + passing CI (job 'verify'), no force-push or deletion, admins included"
gh api -X PUT "repos/$REPO/branches/main/protection" --silent --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["verify"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_linear_history": false
}
JSON

echo "develop: no force-push or deletion; direct pushes allowed (hooks + CI are the gate)"
gh api -X PUT "repos/$REPO/branches/develop/protection" --silent --input - <<'JSON'
{
  "required_status_checks": null,
  "enforce_admins": true,
  "required_pull_request_reviews": null,
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON

echo "Done. Next: set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in both environments (see docs/adr/0006)."
