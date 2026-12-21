import { describe, expect, it } from 'vitest';
import {
  actionFor,
  buildWalkthrough,
  plain,
  readmeOverview,
  targetFor,
  type WalkEntry,
} from './index.ts';

describe('readmeOverview', () => {
  const md =
    '# app\n\nFirst **paragraph** with `code` and a [link](../x.md),\nwrapped.\n\nSecond one.\n\nThird.\n\n## Later\n\nNo.\n';

  it('takes up to two paragraphs after the title and strips markup', () => {
    expect(readmeOverview(md)).toEqual([
      'First paragraph with code and a link, wrapped.',
      'Second one.',
    ]);
  });

  it('stops at a table or code block and survives a README with no body', () => {
    expect(readmeOverview('# t\n\nOnly.\n\n| a | b |\n| - | - |\n')).toEqual(['Only.']);
    expect(readmeOverview('# t\n')).toEqual([]);
    expect(plain('_x_ and `y`')).toBe('x and y');
  });
});

describe('targetFor', () => {
  it('maps a Lives-in cell to its home', () => {
    expect(targetFor('`rohan-fullstack-lab/apps/web` (branch)').id).toBe('production-repo');
    expect(targetFor('`apps/astro-faux-spa` (here)')).toEqual({
      id: 'astro-faux-spa',
      folder: 'apps/astro-faux-spa',
    });
    expect(targetFor('`python/browser-engineering` (here)').folder).toBe(
      'python/browser-engineering'
    );
    // A later mention of an app folder does not make the topic live there.
    expect(targetFor('`docs/architecture.mmd`; L3 for `apps/web` next').id).toBe('docs');
  });
});

describe('buildWalkthrough', () => {
  const tracker = {
    core: [
      {
        n: '1',
        title: 'Core A',
        where: '`rohan-fullstack-lab/apps/web`',
        status: 'todo',
        extra: '',
      },
    ],
    special: [
      {
        title: 'Own app',
        where: '`apps/mine` (here)',
        status: 'in progress',
        extra: '([note](topics/own.md))',
      },
      { title: 'Soon', where: '`apps/soon` (here)', status: 'todo', extra: '' },
      { title: 'Doc', where: '`docs/` here', status: 'done', extra: '' },
    ],
  } as const;
  const data = buildWalkthrough({
    tracker: { core: [...tracker.core], special: [...tracker.special] },
    apps: [{ dir: 'mine', title: 'Mine', topic: 'Focus', readme: '# mine\n\nHello there.\n' }],
    hubReadme: '# hub\n\nAbout.\n',
    decisions: [],
  });

  it('orders real apps, planned apps, then the two link groups', () => {
    expect(data.entries.map((e) => `${e.kind}:${e.id}`)).toEqual([
      'app:mine',
      'planned:soon',
      'link:docs',
      'link:production-repo',
    ]);
  });

  it('keeps topic note links and module numbers, and loses no topic', () => {
    expect(
      data.entries
        .flatMap((e) => e.topics)
        .map((t) => t.title)
        .sort()
    ).toEqual(['Core A', 'Doc', 'Own app', 'Soon']);
    expect(data.entries[0]!.topics[0]).toMatchObject({
      note: 'topics/own.md',
      status: 'in progress',
    });
    expect(data.entries[3]!.topics[0]).toMatchObject({ module: 1, id: 'core-1' });
    expect(data.entries[0]).toMatchObject({ focus: 'Focus', overview: ['Hello there.'] });
    expect(data.about.overview).toEqual(['About.']);
  });
});

describe('actionFor', () => {
  const base = { title: 'T', overview: [], topics: [] };
  const app: WalkEntry = { ...base, id: 'a', kind: 'app' };

  it('opens a published app at /lab/<folder>/ and disables an unpublished one', () => {
    expect(actionFor(app, new Set(['a']))).toMatchObject({ type: 'open', href: '/lab/a/' });
    expect(actionFor(app, new Set())).toMatchObject({ type: 'disabled' });
  });

  it('disables a planned app with its reason and opens a link group externally', () => {
    expect(
      actionFor({ ...base, id: 'p', kind: 'planned', reason: 'Later.' }, new Set(['p']))
    ).toEqual({
      type: 'disabled',
      label: 'Open T',
      reason: 'Later.',
    });
    expect(
      actionFor(
        { ...base, id: 'l', kind: 'link', link: { label: 'Go', href: 'https://x.dev/' } },
        new Set()
      )
    ).toEqual({ type: 'open', label: 'Go', href: 'https://x.dev/', external: true });
  });
});
