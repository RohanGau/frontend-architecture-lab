import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fileTopics, loadTopics } from './index.ts';
import {
  joinSections,
  parseRelease,
  releaseTopics,
  type ReleaseCurriculum,
  type ReleaseItem,
  type ReleaseSnapshot,
} from './release.ts';
import { parseRoadmap, topicCurriculum } from './roadmap.ts';

const ROADMAP = [
  'Module #',
  'Title',
  'Terms',
  'Practice',
  'Module 2',
  'Component Design',
  'Props, Slots (named, default), State',
  'Build a button',
  '',
  'Module 1: Browser Internals',
  'What This Topic Covers',
  'How a page is drawn.',
  'Key Terminology Glossary',
  '* DOM: the document tree',
  'Sub-Topics & Study Breakdown',
  '* Layout: boxes',
  'Hands-On Practice Task (On Your System)',
  '* Step 1 (Measure): record a trace',
  '* Write it up',
].join('\n');

const section: ReleaseCurriculum = {
  heading: 'Module 1: Browser Internals',
  source: 'section',
  overview: 'How a page is drawn.',
  glossary: [{ term: 'DOM', definition: 'the document tree' }],
  subTopics: [{ title: 'Layout', detail: 'boxes' }],
  practiceSteps: [
    { title: 'Step 1 (Measure)', detail: 'record a trace', evidence: ['https://x'], done: true },
    { title: '', detail: 'Write it up', evidence: [], done: false },
  ],
};
const overview: ReleaseCurriculum = {
  heading: 'Module 2: Component Design',
  source: 'overview',
  overview: '',
  glossary: ['Props', 'Slots (named, default)', 'State'].map((term) => ({ term, definition: '' })),
  subTopics: [],
  practiceSteps: [{ title: '', detail: 'Build a button', evidence: [], done: false }],
};

const item = (over: Partial<ReleaseItem>): ReleaseItem => ({
  key: 'browser-internals',
  title: 'Browser internals',
  group: 'core',
  order: 0,
  sections: [],
  progress: 'todo',
  curriculum: section,
  ...over,
});
const release = (items: ReleaseItem[], group = 'core'): ReleaseSnapshot => ({
  schemaVersion: 1,
  track: 'architecture',
  number: 3,
  groups: [{ key: group, title: 'Core modules', items }],
});

describe('Learning release topics', () => {
  it('renders the curriculum exactly as the roadmap file does', () => {
    const roadmap = parseRoadmap(ROADMAP);
    const [full, summary] = releaseTopics(
      release([item({}), item({ key: 'component-design', curriculum: overview })])
    );
    expect(full?.curriculum).toBe(topicCurriculum(roadmap, 'Module 1'));
    expect(summary?.curriculum).toBe(topicCurriculum(roadmap, 'Module 2'));
    expect(full?.subtitle).toBe('Browser Internals');
    expect(summary?.row.n).toBe('2');
  });

  it('maps progress, "Lives in" and the note, byte for byte', () => {
    const note = '# Browser internals\n\nIntro\n## Findings\n\n```md\n## not a section\n```\n';
    const sections = [
      { title: '', body: '# Browser internals\n\nIntro\n' },
      { title: 'Findings', body: '\n```md\n## not a section\n```\n' },
    ];
    expect(joinSections(sections)).toBe(note);
    const [t] = releaseTopics(
      release([item({ progress: 'in_progress', livesIn: '`apps/web`', sections })])
    );
    expect(t?.row).toEqual({
      title: 'Browser internals',
      where: '`apps/web`',
      status: 'in progress',
      n: '1',
    });
    expect(t?.note).toBe(note);
    expect(releaseTopics(release([item({})]))[0]?.note).toBeUndefined();
  });

  it('rejects releases the site cannot render', () => {
    const ok = JSON.stringify(release([item({})]));
    expect(() => parseRelease(ok.replace('"schemaVersion":1', '"schemaVersion":2'))).toThrow(
      /schemaVersion 2/
    );
    expect(() => parseRelease(ok.replace('"architecture"', '"dsa"'))).toThrow(/track "dsa"/);
    expect(() => releaseTopics(release([item({})], 'extra'))).toThrow(/group "extra"/);
    expect(() => releaseTopics(release([item({ key: 'a/b' })]))).toThrow(/not a URL slug/);
    expect(() => releaseTopics(release([item({}), item({})]))).toThrow(/duplicate key/);
    expect(() => releaseTopics(release([item({ curriculum: undefined })]))).toThrow(
      /no curriculum/
    );
  });

  it('builds from LEARNING_RELEASE_FILE when set, else from docs/', () => {
    const dir = mkdtempSync(join(tmpdir(), 'learning-'));
    const file = join(dir, 'architecture.json');
    writeFileSync(file, JSON.stringify(release([item({ title: 'From the API' })])));
    expect(loadTopics(file).map((t) => t.row.title)).toEqual(['From the API']);
    expect(loadTopics('')).toEqual(fileTopics());
  });
});
