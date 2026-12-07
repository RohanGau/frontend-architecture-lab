#!/usr/bin/env node
// Enforces conventional commits (see docs/agents/PREFERENCES.md): type(scope)!: subject.
// Zero dependencies. Called by .husky/commit-msg with the path of the message file.
import { readFileSync } from 'node:fs';

const TYPES = [
  'feat',
  'fix',
  'docs',
  'chore',
  'refactor',
  'test',
  'perf',
  'build',
  'ci',
  'style',
  'revert',
];
const PATTERN = new RegExp(`^(${TYPES.join('|')})(\\([a-z0-9][a-z0-9-]*\\))?!?: \\S.*$`);

const file = process.argv[2];
if (!file) {
  console.error('usage: check-commit-msg.mjs <message-file>');
  process.exit(2);
}

const subject =
  readFileSync(file, 'utf8')
    .split('\n')
    .find((l) => l.trim() !== '' && !l.startsWith('#')) ?? '';

if (/^(Merge|Revert|fixup!|squash!) /.test(subject) || PATTERN.test(subject)) {
  if (subject.length > 100) {
    console.error(`commit-msg: subject is ${subject.length} chars; keep it at 100 or less.`);
    process.exit(1);
  }
  process.exit(0);
}

console.error(`commit-msg: "${subject}" is not a conventional commit.
Expected: <type>(<optional-slug>): <subject>
Types: ${TYPES.join(', ')}
Examples: docs(agents): refresh handoff | feat(dom-depth): add depth probe | chore: bump prettier`);
process.exit(1);
