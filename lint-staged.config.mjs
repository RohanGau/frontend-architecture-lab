export default {
  // Prettier is the only formatter (AGENTS.md); fixes staged files and re-stages them.
  '*': 'prettier --write --ignore-unknown',
  // Repo-wide validation; a function config runs it once without file arguments.
  '{AGENTS.md,CLAUDE.md,README.md,docs/**,.agents/**,scripts/**}': () =>
    'node scripts/check-agents.mjs',
};
