export default {
  // Prettier is the only formatter (AGENTS.md); fixes staged files and re-stages them.
  '*': 'prettier --write --ignore-unknown',
  // Repo-wide validation; a function config runs it once without file arguments.
  '{AGENTS.md,CLAUDE.md,README.md,docs/**,.agents/**,scripts/**}': () =>
    'node scripts/check-agents.mjs',
  // Lab mount consistency (ADR-0005) when an app's mount-related files change.
  '{apps/*/{package.json,wrangler.toml,vite.config.*,public/_headers},site/{package.json,wrangler.toml,next.config.ts}}':
    () => 'node scripts/check-labs.mjs',
};
