// @vitest-environment jsdom
// Fails when docs/TRACKER.md, the apps/*/package.json manifests and what the page renders disagree.
// TRACKER is read here with a deliberately naive parser (not the one under test).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { WALKTHROUGH } from '../../src/modules/walkthrough/index.ts';
import { Walkthrough } from './Walkthrough';

const repo = join(__dirname, '../../../..');
const tracker = readFileSync(join(repo, 'docs/TRACKER.md'), 'utf8');

type Row = { title: string; where: string; status: string; core: boolean };

function trackerRows(): Row[] {
  const rows: Row[] = [];
  let section = '';
  for (const line of tracker.split('\n')) {
    if (line.startsWith('## ')) section = line.slice(3).trim();
    if (!line.startsWith('|') || !['Core modules', 'Special topics'].includes(section)) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.every((c) => /^:?-+:?$/.test(c)) || cells[0] === '#' || cells[0] === 'Topic')
      continue;
    const core = section === 'Core modules';
    const [title, where, status] = core ? cells.slice(1) : cells;
    rows.push({
      title: title!,
      where: where!,
      status: status!.split(' ')[0] === 'in' ? 'in progress' : status!.split(' ')[0]!,
      core,
    });
  }
  return rows;
}
const plain = (s: string) => s.replace(/`/g, '');

describe('TRACKER vs the walkthrough data', () => {
  const rows = trackerRows();
  const all = WALKTHROUGH.entries.flatMap((e) => e.topics.map((t) => ({ entry: e.id, topic: t })));

  it('reads the expected number of rows (guards the naive parser)', () => {
    expect(rows.filter((r) => r.core)).toHaveLength(8);
    expect(rows.length).toBeGreaterThan(20);
  });

  it('places every TRACKER row in exactly one entry, with its status', () => {
    for (const row of rows) {
      const hits = all.filter((a) => a.topic.title === plain(row.title));
      expect(hits, `topic "${row.title}"`).toHaveLength(1);
      expect(hits[0]!.topic.status, row.title).toBe(row.status);
    }
    expect(all).toHaveLength(rows.length);
  });

  it("puts a topic where its 'Lives in' cell says", () => {
    const entryOf = (title: string) => all.find((a) => a.topic.title === title)?.entry;
    for (const row of rows) {
      const where = plain(row.where);
      const expected = where.startsWith('rohan-fullstack-lab')
        ? 'production-repo'
        : (/^(apps|python)\/([a-z0-9-]+)/.exec(where)?.[2] ?? 'docs');
      expect(entryOf(plain(row.title)), row.title).toBe(expected);
    }
  });

  it('has an entry for every apps/<folder> with a lab manifest and uses its manifest text', () => {
    const appsDir = join(repo, 'apps');
    const manifests = readdirSync(appsDir)
      .filter((d) => existsSync(join(appsDir, d, 'package.json')))
      .map((d) => ({
        dir: d,
        pkg: JSON.parse(readFileSync(join(appsDir, d, 'package.json'), 'utf8')),
      }))
      .filter((a) => a.pkg.lab);
    expect(manifests.length).toBeGreaterThan(0);
    expect(manifests.map((m) => m.dir)).not.toContain('lab-hub');
    for (const { dir, pkg } of manifests) {
      const e = WALKTHROUGH.entries.find((x) => x.id === dir);
      expect(e, `entry for apps/${dir}`).toMatchObject({ kind: 'app', title: pkg.lab.title });
      expect(e?.focus).toBe(pkg.lab.topic);
      expect(e?.overview.length, `README overview of apps/${dir}`).toBeGreaterThan(0);
    }
    const apps = WALKTHROUGH.entries.filter((e) => e.kind === 'app').map((e) => e.id);
    expect(apps.sort()).toEqual(manifests.map((m) => m.dir).sort());
  });

  it('lists as planned exactly the apps/<name> and python/<name> folders TRACKER names that do not exist', () => {
    const named = new Set(
      rows.map((r) => /^(?:apps|python)\/([a-z0-9-]+)/.exec(plain(r.where))?.[1]).filter(Boolean)
    );
    const real = new Set(WALKTHROUGH.entries.filter((e) => e.kind === 'app').map((e) => e.id));
    const planned = WALKTHROUGH.entries.filter((e) => e.kind === 'planned').map((e) => e.id);
    expect(planned.sort()).toEqual([...named].filter((n) => !real.has(n!)).sort());
  });
});

describe('what the page renders', () => {
  it('shows every TRACKER topic in the right column of exactly one entry', () => {
    const seen: string[] = [];
    for (const e of WALKTHROUGH.entries) {
      window.location.hash = `#/app/${e.id}`;
      const { unmount } = render(
        <Walkthrough data={WALKTHROUGH} state={{ published: [], env: 'production' }} />
      );
      const aside = screen.getByRole('complementary', { name: `Topics for ${e.title}` });
      for (const t of e.topics) {
        expect(
          within(aside).getAllByText(new RegExp(t.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))[0]
        ).toBeInTheDocument();
        seen.push(t.title);
      }
      unmount();
    }
    expect(seen.sort()).toEqual(
      trackerRows()
        .map((r) => plain(r.title))
        .sort()
    );
  });
});
