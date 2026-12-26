// Topic content from a Learning release (rohan-fullstack-lab ADR-0005, this repo's ADR-0011):
// the JSON snapshot the API publishes for the `architecture` track. It replaces TRACKER rows, the
// roadmap and docs/topics/*.md as the source of topic pages; ADRs and other docs still come from
// docs/. The curriculum is turned back into roadmap lines, so pages render exactly as from files.
import { escapeMd, sectionMarkdown, summaryMarkdown } from './roadmap.ts';
import type { TopicGroup } from './topics.ts';
import type { Status, TrackerRow } from './tracker.ts';

export const RELEASE_SCHEMA_VERSION = 1;

type Section = { title: string; body: string };
type PracticeStep = { title: string; detail: string; evidence: string[]; done: boolean };
export type ReleaseCurriculum = {
  heading: string;
  source: 'section' | 'overview';
  overview: string;
  glossary: { term: string; definition: string }[];
  subTopics: { title: string; detail: string }[];
  practiceSteps: PracticeStep[];
};
export type ReleaseItem = {
  key: string;
  title: string;
  group: string;
  order: number;
  sections: Section[];
  progress: 'todo' | 'in_progress' | 'done';
  livesIn?: string;
  curriculum?: ReleaseCurriculum;
};
export type ReleaseSnapshot = {
  schemaVersion: number;
  track: string;
  number: number;
  groups: { key: string; title: string; items: ReleaseItem[] }[];
};

/** Everything a topic page needs, from either source. */
export type TopicContent = {
  slug: string;
  group: TopicGroup;
  row: TrackerRow;
  /** Curriculum as Markdown (roadmap.ts output). */
  curriculum: string;
  /** The roadmap's own title, e.g. "How Deep is Your DOM? ...". */
  subtitle?: string;
  /** The whole note, if there is one. */
  note?: string;
};

const STATUS: Record<ReleaseItem['progress'], Status> = {
  todo: 'todo',
  in_progress: 'in progress',
  done: 'done',
};
const GROUPS: readonly TopicGroup[] = ['core', 'special'];
const SUBHEADINGS = {
  overview: 'What This Topic Covers',
  glossary: 'Key Terminology Glossary',
  subTopics: 'Sub-Topics & Study Breakdown',
  practiceSteps: 'Hands-On Practice Task (On Your System)',
} as const;

/** Inverse of the API's `splitMarkdownSections`: the note exactly as it was written. */
export const joinSections = (sections: readonly Section[]): string =>
  sections
    .map((s, i) => (i === 0 && s.title === '' ? s.body : `## ${s.title}\n${s.body}`))
    .join('');

const labelled = (label: string, text: string) => (label ? `${label}: ${text}` : text);

/** The roadmap lines of a full section, as the importer read them (minus blank lines). */
export function sectionLines(c: ReleaseCurriculum): string[] {
  const out = [c.heading];
  if (c.overview) out.push(SUBHEADINGS.overview, ...c.overview.split('\n'));
  if (c.glossary.length) {
    out.push(SUBHEADINGS.glossary);
    for (const g of c.glossary)
      out.push(`* ${labelled(g.definition ? g.term : '', g.definition || g.term)}`);
  }
  if (c.subTopics.length) {
    out.push(SUBHEADINGS.subTopics);
    for (const s of c.subTopics) out.push(`* ${labelled(s.title, s.detail)}`);
  }
  if (c.practiceSteps.length) {
    out.push(SUBHEADINGS.practiceSteps);
    for (const p of c.practiceSteps) out.push(`* ${labelled(p.title, p.detail)}`);
  }
  return out;
}

const PREFIX = /^(Module (\d+)|Special Topic):\s*/;

export function curriculumMarkdown(c: ReleaseCurriculum): string {
  if (c.source === 'section') {
    const [header = '', ...lines] = sectionLines(c);
    return sectionMarkdown({ header, lines });
  }
  const [first, ...more] = c.practiceSteps.map((p) => labelled(p.title, p.detail));
  const md = summaryMarkdown({
    n: Number(PREFIX.exec(c.heading)?.[2] ?? 0),
    title: c.heading.replace(PREFIX, ''),
    terms: c.glossary.map((g) => g.term),
    practice: first ?? '',
  });
  return [md, ...more.map((p) => `- ${escapeMd(p)}`)].join('\n');
}

function fail(message: string): never {
  throw new Error(`Learning release: ${message}`);
}

/** Parses and checks a release; throws on anything the site cannot render. */
export function parseRelease(json: string, track = 'architecture'): ReleaseSnapshot {
  const data = JSON.parse(json) as Partial<ReleaseSnapshot>;
  if (data.schemaVersion !== RELEASE_SCHEMA_VERSION)
    fail(`schemaVersion ${String(data.schemaVersion)}, the site reads ${RELEASE_SCHEMA_VERSION}`);
  if (data.track !== track) fail(`track "${String(data.track)}", expected "${track}"`);
  if (typeof data.number !== 'number') fail('no release number');
  if (!Array.isArray(data.groups)) fail('no groups');
  return data as ReleaseSnapshot;
}

/** Topic pages in release order. Every item needs a curriculum; the site has no other source. */
export function releaseTopics(release: ReleaseSnapshot): TopicContent[] {
  const seen = new Set<string>();
  return release.groups.flatMap((g) => {
    const group = GROUPS.find((k) => k === g.key);
    if (!group) fail(`group "${g.key}" is not one of ${GROUPS.join(', ')}`);
    return g.items.map((item): TopicContent => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.key)) fail(`key "${item.key}" is not a URL slug`);
      if (seen.has(item.key)) fail(`duplicate key "${item.key}"`);
      seen.add(item.key);
      if (!item.curriculum) fail(`"${item.key}" has no curriculum`);
      const status = STATUS[item.progress];
      if (!status) fail(`"${item.key}" has progress "${String(item.progress)}"`);
      const n = group === 'core' ? PREFIX.exec(item.curriculum.heading)?.[2] : undefined;
      const row: TrackerRow = { title: item.title, where: item.livesIn ?? '', status };
      if (n) row.n = n;
      const topic: TopicContent = {
        slug: item.key,
        group,
        row,
        curriculum: curriculumMarkdown(item.curriculum),
        subtitle: item.curriculum.heading.replace(PREFIX, ''),
      };
      const note = joinSections(item.sections);
      if (note) topic.note = note;
      return topic;
    });
  });
}
