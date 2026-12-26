// Public API of the content module: every page of the /lab/ docs site, built from docs/ at build
// time. Pages: one per curriculum topic, one per ADR, and a few repo docs (TRACKER, ARD, ...).
import type { Root as HastRoot } from 'hast';
import type { Root as MdRoot } from 'mdast';
import {
  describe,
  parseMarkdown,
  renderMarkdown,
  type RenderedDoc,
  type RouteMap,
  type TocHeading,
} from './markdown.ts';
import { parseRelease, releaseTopics, type TopicContent } from './release.ts';
import { GITHUB_BLOB, listRepoDir, readPath, readRepoFile, repoFileExists } from './repo.ts';
import { parseRoadmap, roadmapTitle, topicCurriculum } from './roadmap.ts';
import { TOPICS } from './topics.ts';
import { parseAdr, parseTracker, stripFrontmatter, type AdrMeta, type Status } from './tracker.ts';

export type { RenderedDoc, Status, TocHeading };
export { STATUSES } from './tracker.ts';
export { TOPICS } from './topics.ts';

export type NavItem = {
  /** Site route without the /lab base path, e.g. `/docs/adr/0004/`; labs use a full `/lab/...` href. */
  href: string;
  label: string;
  prefix?: string;
  status?: Status;
  /** Lab apps are separate Workers: plain links, not client-side navigation. */
  external?: boolean;
  /** Labs only: false when the app failed its gate in the last deploy. */
  live?: boolean;
};
export type NavGroup = { id: string; title: string; items: NavItem[] };

export type Lab = { slug: string; title: string; topic?: string; live: boolean; href: string };

export type Page = {
  slug: string[];
  href: string;
  kind: 'topic' | 'doc' | 'adr';
  eyebrow: string;
  title: string;
  subtitle?: string;
  description: string;
  status?: string;
  /** Topic pages: the TRACKER "Lives in" cell, rendered. */
  livesIn?: HastRoot;
  doc: RenderedDoc;
  /** Where to read or edit the source on GitHub. */
  source: string;
  prev?: NavItem;
  next?: NavItem;
};

export type Home = {
  counts: Record<Status, number>;
  total: number;
  inProgress: NavItem[];
  decisions: NavItem[];
  labs: Lab[];
};

type DocDef = { slug: string; file: string; label: string };
const DOCS: readonly DocDef[] = [
  { slug: 'tracker', file: 'docs/TRACKER.md', label: 'Tracker' },
  { slug: 'ard', file: 'docs/ARD.md', label: 'Architecture drivers (ARD)' },
  { slug: 'risks', file: 'docs/RISKSTORMING.md', label: 'Risk register' },
  { slug: 'architecture', file: 'docs/architecture.mmd', label: 'C4 diagram' },
  { slug: 'conventions', file: 'docs/CONVENTIONS.md', label: 'Conventions' },
  { slug: 'glossary', file: 'docs/agents/GLOSSARY.md', label: 'Glossary' },
];

/** Folder names a lab app may not use: the docs site owns /lab/docs/. */
export const RESERVED_SEGMENTS = ['docs'] as const;

const topicHref = (slug: string) => `/docs/topics/${slug}/`;
const adrHref = (id: string) => `/docs/adr/${id}/`;
const docHref = (slug: string) => `/docs/${slug}/`;

type LabManifest = { title?: unknown; topic?: unknown };

/** Apps with a `lab` manifest. LAB_APPS (set by lab-deploy at build time) marks which are live. */
export function readLabs(labAppsEnv = process.env.LAB_APPS): Lab[] {
  let deployed: Set<string> | null = null;
  if (labAppsEnv) {
    const parsed: unknown = JSON.parse(labAppsEnv);
    if (!Array.isArray(parsed)) throw new Error('LAB_APPS must be a JSON array');
    deployed = new Set(
      parsed.map((a: unknown) =>
        typeof a === 'object' && a !== null && 'slug' in a ? String(a.slug) : ''
      )
    );
  }
  return listRepoDir('apps')
    .filter((dir) => repoFileExists(`apps/${dir}/package.json`))
    .flatMap((dir) => {
      const pkg = JSON.parse(readRepoFile(`apps/${dir}/package.json`)) as { lab?: LabManifest };
      if (!pkg.lab || typeof pkg.lab.title !== 'string') return [];
      const lab: Lab = {
        slug: dir,
        title: pkg.lab.title,
        live: deployed ? deployed.has(dir) : true,
        href: `/lab/${dir}/`,
      };
      if (typeof pkg.lab.topic === 'string') lab.topic = pkg.lab.topic;
      return [lab];
    });
}

type Catalog = {
  groups: NavGroup[];
  pages: Map<string, Page>;
  home: Home;
};

let cached: Catalog | undefined;

/** Topics from TRACKER, the roadmap and docs/topics/*.md; throws if they drift from topics.ts. */
export function fileTopics(): TopicContent[] {
  const tracker = parseTracker(readRepoFile('docs/TRACKER.md'));
  const roadmap = parseRoadmap(readRepoFile('docs/curriculum/roadmap.txt'));
  const rows = [...tracker.core, ...tracker.special];
  const known = new Set(TOPICS.map((t) => t.tracker));
  const missing = rows.filter((r) => !known.has(r.title)).map((r) => r.title);
  if (missing.length) {
    throw new Error(`content: TRACKER rows without a slug in topics.ts: ${missing.join(', ')}`);
  }
  return TOPICS.map((t) => {
    const row = rows.find((r) => r.title === t.tracker);
    if (!row) throw new Error(`content: no TRACKER row "${t.tracker}" (topics.ts, ${t.slug})`);
    const curriculum = topicCurriculum(roadmap, t.roadmap);
    if (!curriculum) throw new Error(`content: no roadmap section "${t.roadmap}" (${t.slug})`);
    const topic: TopicContent = { slug: t.slug, group: t.group, row, curriculum };
    const subtitle = roadmapTitle(roadmap, t.roadmap);
    if (subtitle) topic.subtitle = subtitle;
    const notePath = `docs/topics/${t.slug}.md`;
    if (repoFileExists(notePath)) topic.note = readRepoFile(notePath);
    return topic;
  });
}

/**
 * Topic pages come from the Learning release in LEARNING_RELEASE_FILE when it is set (CI fetches
 * it, ADR-0011), else from the files in docs/.
 */
export function loadTopics(releaseFile = process.env.LEARNING_RELEASE_FILE): TopicContent[] {
  if (!releaseFile) return fileTopics();
  return releaseTopics(parseRelease(readPath(releaseFile)));
}

function build(): Catalog {
  const adrs: AdrMeta[] = listRepoDir('docs/adr')
    .filter((f) => /^\d{4}-.*\.md$/.test(f))
    .map((f) => parseAdr(f, readRepoFile(`docs/adr/${f}`)));
  const labs = readLabs();
  const topics = loadTopics();

  const routes = new Map<string, string>();
  for (const t of topics) routes.set(`docs/topics/${t.slug}.md`, topicHref(t.slug));
  for (const a of adrs) routes.set(`docs/adr/${a.file}`, adrHref(a.id));
  for (const d of DOCS) routes.set(d.file, docHref(d.slug));
  const routeMap: RouteMap = routes;

  const pages: Page[] = [];

  for (const t of topics) {
    const { row } = t;
    const notePath = `docs/topics/${t.slug}.md`;
    const chunks: MdRoot[] = [
      parseMarkdown(t.curriculum, { fromFile: 'docs/curriculum/roadmap.txt', routes: routeMap }),
      parseMarkdown('## My notes', { fromFile: notePath, routes: routeMap }),
      t.note !== undefined
        ? parseMarkdown(t.note, {
            fromFile: notePath,
            routes: routeMap,
            dropTitle: true,
            demote: 1,
          })
        : parseMarkdown(
            `Not started. The \`start-topic\` skill creates \`${notePath}\`, and it appears here.`,
            { fromFile: notePath, routes: routeMap }
          ),
    ];
    const doc = renderMarkdown(chunks);
    const where = renderMarkdown([
      parseMarkdown(row.where, { fromFile: 'docs/TRACKER.md', routes: routeMap }),
    ]);
    const page: Page = {
      slug: ['topics', t.slug],
      href: topicHref(t.slug),
      kind: 'topic',
      eyebrow: t.group === 'core' ? `Module ${row.n ?? ''}`.trim() : 'Special topic',
      title: row.title,
      description: describe(doc.summary, row.title),
      status: row.status,
      livesIn: where.hast,
      doc,
      source: `${GITHUB_BLOB}/${repoFileExists(notePath) ? notePath : 'docs/curriculum/roadmap.txt'}`,
    };
    if (t.subtitle && t.subtitle.toLowerCase() !== row.title.toLowerCase())
      page.subtitle = t.subtitle;
    pages.push(page);
  }

  for (const d of DOCS) {
    const raw = readRepoFile(d.file);
    const isMermaid = d.file.endsWith('.mmd');
    const md = isMermaid
      ? `Mermaid source of the C4 container diagram. Paste it into [mermaid.live](https://mermaid.live) to render it.\n\n\`\`\`mermaid\n${raw.trimEnd()}\n\`\`\`\n`
      : raw;
    const title = isMermaid ? 'C4 diagram' : (/^# (.+)$/m.exec(md)?.[1]?.trim() ?? d.label);
    const doc = renderMarkdown([
      parseMarkdown(md, { fromFile: d.file, routes: routeMap, dropTitle: true }),
    ]);
    pages.push({
      slug: [d.slug],
      href: docHref(d.slug),
      kind: 'doc',
      eyebrow: 'Docs',
      title,
      description: describe(doc.summary, title),
      doc,
      source: `${GITHUB_BLOB}/${d.file}`,
    });
  }

  for (const a of adrs) {
    const file = `docs/adr/${a.file}`;
    const doc = renderMarkdown([
      parseMarkdown(stripFrontmatter(readRepoFile(file)), {
        fromFile: file,
        routes: routeMap,
        dropTitle: true,
      }),
    ]);
    pages.push({
      slug: ['adr', a.id],
      href: adrHref(a.id),
      kind: 'adr',
      eyebrow: `ADR-${a.id}`,
      title: a.title,
      description: describe(doc.summary, a.title),
      status: a.status,
      doc,
      source: `${GITHUB_BLOB}/${file}`,
    });
  }

  const topicItem = ({ slug, row }: TopicContent): NavItem => {
    const item: NavItem = { href: topicHref(slug), label: row.title, status: row.status };
    if (row.n) item.prefix = row.n;
    return item;
  };
  const groups: NavGroup[] = [
    {
      id: 'start',
      title: 'Start',
      items: [
        { href: '/', label: 'Overview' },
        { href: docHref('tracker'), label: 'Tracker' },
      ],
    },
    {
      id: 'core',
      title: 'Core modules',
      items: topics.filter((t) => t.group === 'core').map(topicItem),
    },
    {
      id: 'special',
      title: 'Special topics',
      items: topics.filter((t) => t.group === 'special').map(topicItem),
    },
    {
      id: 'docs',
      title: 'Architecture docs',
      items: DOCS.filter((d) => d.slug !== 'tracker').map((d) => ({
        href: docHref(d.slug),
        label: d.label,
      })),
    },
    {
      id: 'decisions',
      title: 'Decisions',
      items: adrs.map((a) => ({ href: adrHref(a.id), label: a.title, prefix: a.id })),
    },
    {
      id: 'labs',
      title: 'Labs',
      items: labs.map((l) => ({ href: l.href, label: l.title, external: true, live: l.live })),
    },
  ];

  // Previous / next follow the sidebar order, skipping the home page and external labs.
  const byHref = new Map(pages.map((p) => [p.href, p]));
  const order = groups.flatMap((g) => g.items).filter((i) => !i.external && byHref.has(i.href));
  order.forEach((item, i) => {
    const page = byHref.get(item.href);
    if (!page) return;
    const prev = order[i - 1];
    const next = order[i + 1];
    if (prev) page.prev = prev;
    if (next) page.next = next;
  });

  const counts: Record<Status, number> = { todo: 0, 'in progress': 0, done: 0 };
  for (const t of topics) counts[t.row.status]++;
  const home: Home = {
    counts,
    total: topics.length,
    inProgress: topics.filter((t) => t.row.status === 'in progress').map(topicItem),
    decisions: adrs
      .slice(-3)
      .reverse()
      .map((a) => ({ href: adrHref(a.id), label: a.title, prefix: a.id })),
    labs,
  };

  return { groups, pages: new Map(pages.map((p) => [p.slug.join('/'), p])), home };
}

const catalog = (): Catalog => (cached ??= build());

export const navGroups = (): NavGroup[] => catalog().groups;
export const allPages = (): Page[] => [...catalog().pages.values()];
export const getPage = (slug: readonly string[]): Page | undefined =>
  catalog().pages.get(slug.join('/'));
export const getHome = (): Home => catalog().home;
