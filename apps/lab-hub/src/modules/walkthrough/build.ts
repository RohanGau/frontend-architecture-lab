// Pure builder for the /lab/ walkthrough data. Used by scripts/gen-docs.mjs at build time (it does
// the file reads), never at request time. See docs/adr/0010.
import type { Decision, Docs, Status, Topic } from '../docs/index.ts';

export const REPO = 'https://github.com/RohanGau/frontend-architecture-lab';
export const PRODUCTION_REPO = 'https://github.com/RohanGau/rohan-fullstack-lab';

export type WalkTopic = {
  id: string;
  title: string;
  /** Core module number; absent for special topics. */
  module?: number;
  status: Status;
  /** Plain-text "Lives in" cell of TRACKER. */
  livesIn: string;
  /** Path of the topic note relative to docs/, e.g. `topics/riskstorming.md`. */
  note?: string;
};

/**
 * One nav entry. `app`: has a `lab` manifest (open-able when published). `planned`: TRACKER says it
 * will live under apps/<name> (or python/<name>) but the folder does not exist yet. `link`: a group
 * of topics that do not live in an app folder here (production repo, docs).
 */
export type WalkEntry = {
  id: string;
  title: string;
  kind: 'app' | 'planned' | 'link';
  /** `lab.topic` of the manifest: what the app itself practises. */
  focus?: string;
  overview: string[];
  /** Repo folder, e.g. `apps/react-app`. */
  folder?: string;
  source?: string;
  /** Why a planned entry cannot be opened. */
  reason?: string;
  /** Action of a `link` entry. */
  link?: { label: string; href: string };
  topics: WalkTopic[];
};

export type WalkData = {
  entries: WalkEntry[];
  about: { overview: string[]; decisions: Decision[]; source: string };
};

export type Manifest = { dir: string; title: string; topic?: string; readme?: string };

export type BuildInput = {
  tracker: Pick<Docs, 'core' | 'special'>;
  apps: Manifest[];
  hubReadme: string;
  decisions: Decision[];
};

export const PRODUCTION_ID = 'production-repo';
export const DOCS_ID = 'docs';

const MD_LINK = /\[([^\]]*)\]\(([^)]*)\)/g;

/** Plain text from a TRACKER or README fragment: links keep their text, markup is dropped. */
export const plain = (md: string): string =>
  md
    .replace(MD_LINK, '$1')
    .replace(/[`*]/g, '')
    .replace(/(^|\s)_([^_]+)_(?=\s|[.,;:]|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();

/** First paragraphs under the `# Title` of a README, up to the first `##`, table or code block. */
export function readmeOverview(md: string, max = 2): string[] {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => l.startsWith('# '));
  const out: string[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push(plain(para.join(' ')));
    para = [];
  };
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ') || line.startsWith('```') || line.startsWith('|')) break;
    if (line.trim() === '') flush();
    else para.push(line.trim());
    if (out.length >= max) break;
  }
  flush();
  return out.slice(0, max).filter(Boolean);
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const noteOf = (extra: string): string | undefined =>
  [...extra.matchAll(MD_LINK)].map((m) => m[2]).find((href) => href?.endsWith('.md'));

function toWalkTopic(t: Topic): WalkTopic {
  const note = noteOf(t.extra);
  const module = t.n ? Number(t.n) : undefined;
  return {
    id: module ? `core-${module}` : slug(t.title),
    title: plain(t.title),
    ...(module ? { module } : {}),
    status: t.status,
    livesIn: plain(t.where),
    ...(note ? { note } : {}),
  };
}

/**
 * Where a topic's practice lives. Only a "Lives in" cell that STARTS with `apps/<x>` or `python/<x>`
 * names its own folder here; a later mention ("L3-L4 for apps/web next") does not.
 */
export function targetFor(where: string): { id: string; folder?: string } {
  const text = plain(where);
  if (text.startsWith('rohan-fullstack-lab')) return { id: PRODUCTION_ID };
  const app = /^apps\/([a-z0-9][a-z0-9-]*)/.exec(text)?.[1];
  if (app) return { id: app, folder: `apps/${app}` };
  const py = /^python\/([a-z0-9][a-z0-9-]*)/.exec(text)?.[1];
  if (py) return { id: py, folder: `python/${py}` };
  return { id: DOCS_ID };
}

/** Nicer titles for planned folders; anything not listed falls back to the humanized folder name. */
const PLANNED_TITLES: Record<string, string> = {
  'astro-faux-spa': 'Astro faux SPA',
  'browser-engineering': 'Browser engineering (Python)',
  'local-first-sync': 'Local-first sync',
};
const humanize = (id: string) => {
  const words = id.replace(/-/g, ' ');
  return PLANNED_TITLES[id] ?? words.charAt(0).toUpperCase() + words.slice(1);
};

export function buildWalkthrough({ tracker, apps, hubReadme, decisions }: BuildInput): WalkData {
  const topics = [...tracker.core, ...tracker.special].map((t) => ({
    topic: toWalkTopic(t),
    target: targetFor(t.where),
  }));
  const topicsOf = (id: string) => topics.filter((t) => t.target.id === id).map((t) => t.topic);

  const real = [...apps].sort((a, b) => a.dir.localeCompare(b.dir));
  const realIds = new Set(real.map((a) => a.dir));
  const entries: WalkEntry[] = real.map((a) => ({
    id: a.dir,
    title: a.title,
    kind: 'app',
    ...(a.topic ? { focus: a.topic } : {}),
    overview: a.readme ? readmeOverview(a.readme) : [],
    folder: `apps/${a.dir}`,
    source: `${REPO}/tree/main/apps/${a.dir}`,
    topics: topicsOf(a.dir),
  }));

  const planned = new Map<string, string>();
  for (const { target } of topics) {
    if (target.folder && !realIds.has(target.id) && !planned.has(target.id)) {
      planned.set(target.id, target.folder);
    }
  }
  for (const [id, folder] of planned) {
    const mine = topicsOf(id);
    const names = mine.map((t) => t.title).join('; ');
    entries.push({
      id,
      title: humanize(id),
      kind: 'planned',
      overview: [
        `Planned practice app in ${folder}. It will hold the hands-on work for: ${names}.`,
        'Nothing is built yet: an app is created only when its topic starts (ADR-0001).',
      ],
      folder,
      reason: 'Planned: the folder does not exist yet, so there is nothing to open.',
      topics: mine,
    });
  }

  const docsTopics = topicsOf(DOCS_ID);
  if (docsTopics.length) {
    entries.push({
      id: DOCS_ID,
      title: 'Docs and design notes',
      kind: 'link',
      overview: [
        "Topics whose deliverable is a document, diagram or decision record in this repo's docs/ folder, not a running app.",
        'Each row links its topic note once it exists.',
      ],
      link: { label: 'Open the practice tracker', href: `${REPO}/blob/main/docs/TRACKER.md` },
      topics: docsTopics,
    });
  }
  const production = topicsOf(PRODUCTION_ID);
  if (production.length) {
    entries.push({
      id: PRODUCTION_ID,
      title: 'Practised in the production repo',
      kind: 'link',
      overview: [
        'Core-module exercises that improve the real site and admin panel. They are done on branches of rohan-fullstack-lab, which is not an app folder here.',
        'Their learning notes, evidence and status stay in this repo.',
      ],
      link: { label: 'Open rohan-fullstack-lab', href: PRODUCTION_REPO },
      topics: production,
    });
  }

  return {
    entries,
    about: { overview: readmeOverview(hubReadme), decisions, source: REPO },
  };
}

/** What the "Open app" action does for an entry, given which apps the last gated deploy published. */
export type Action =
  | { type: 'open'; label: string; href: string; external: boolean }
  | { type: 'disabled'; label: string; reason: string };

export const UNAVAILABLE =
  'Not available: this app is not in the last gated deploy (it failed its checks or was never deployed).';

export function actionFor(entry: WalkEntry, published: ReadonlySet<string>): Action {
  const label = `Open ${entry.title}`;
  if (entry.kind === 'link' && entry.link) {
    return { type: 'open', label: entry.link.label, href: entry.link.href, external: true };
  }
  if (entry.kind === 'app' && published.has(entry.id)) {
    return { type: 'open', label, href: `/lab/${entry.id}/`, external: false };
  }
  return {
    type: 'disabled',
    label,
    reason: entry.kind === 'planned' ? (entry.reason ?? 'Planned.') : UNAVAILABLE,
  };
}
