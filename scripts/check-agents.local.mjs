// Repo-specific agent-docs checks for frontend-architecture-lab. Loaded by check-agents.mjs.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const required = ['docs/curriculum/roadmap.txt'];

// A `done` row must link evidence that exists: a topic note, ADR or app (relative link, from docs/).
export function check({ root, fail, trackerText, LINK }) {
  for (const line of trackerText.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    const status = cells[cells.length - 2] ?? '';
    if (!line.startsWith('|') || !/^done\b/.test(status)) continue;
    const targets = [...status.matchAll(LINK)]
      .map(([, href]) => href)
      .filter((href) => !/^(https?:|mailto:|#)/.test(href));
    if (targets.length === 0)
      fail('docs/TRACKER.md', `row marked done without a link to a note or app: ${cells[1]}`);
    else if (!targets.some((href) => existsSync(resolve(join(root, 'docs'), href.split('#')[0]))))
      fail('docs/TRACKER.md', `done row links nothing that exists: ${cells[1]}`);
  }
}
