// Types and the TRACKER parser for the walkthrough page. Pure functions, no I/O,
// so the same code runs in the browser bundle and in tests.

export type TopicStatus = 'todo' | 'in progress' | 'done';

export type AppKind = 'lab' | 'repo' | 'production' | 'reference';

export interface WalkLink {
  label: string;
  href: string;
}

export interface WalkApp {
  id: string;
  title: string;
  kind: AppKind;
  summary: string;
  /** Short facts shown as a definition list: Stack, Runtime, Mount, ... */
  facts: ReadonlyArray<readonly [label: string, value: string]>;
  /** Live URL for the "Open app" button. Absent means "not deployed", see `noUrlReason`. */
  url?: string;
  noUrlReason?: string;
  links: ReadonlyArray<WalkLink>;
}

export interface WalkTopic {
  id: string;
  title: string;
  /** Id of the WalkApp this topic's work lives in. */
  appId: string;
  /** Plain-text "Lives in" cell from TRACKER. */
  livesIn: string;
  status: TopicStatus;
  /** Path of the topic note relative to docs/, e.g. `topics/riskstorming.md`. */
  note?: string;
  /** Core module number, absent for special topics. */
  module?: number;
}

const MD_LINK = /\[([^\]]*)\]\(([^)]*)\)/g;

const plain = (cell: string): string =>
  cell.replace(MD_LINK, '$1').replace(/`/g, '').replace(/\s+/g, ' ').trim();

const slug = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function cells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function parseStatus(cell: string): { status: TopicStatus; note?: string } {
  const text = plain(cell).toLowerCase();
  const status: TopicStatus = text.startsWith('done')
    ? 'done'
    : text.startsWith('in progress')
      ? 'in progress'
      : 'todo';
  const note = [...cell.matchAll(MD_LINK)].map((m) => m[2]).find((href) => href?.endsWith('.md'));
  return note ? { status, note } : { status };
}

/** Topics whose work lives in the production repo map to it; everything else lives in this repo. */
export function appIdFor(livesIn: string): string {
  return livesIn.replace(/`/g, '').trim().startsWith('rohan-fullstack-lab')
    ? 'rohan-fullstack-lab'
    : 'frontend-architecture-lab';
}

/** Reads the "Core modules" and "Special topics" tables of docs/TRACKER.md. */
export function parseTracker(markdown: string): WalkTopic[] {
  const topics: WalkTopic[] = [];
  let section: 'core' | 'special' | null = null;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('## ')) {
      section = line.startsWith('## Core modules')
        ? 'core'
        : line.startsWith('## Special topics')
          ? 'special'
          : null;
      continue;
    }
    if (!section || !line.trimStart().startsWith('|')) continue;
    const c = cells(line);
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    const row = section === 'core' ? c : ['', ...c];
    const [num, title, lives, statusCell] = row;
    if (title === undefined || lives === undefined || statusCell === undefined) continue;
    if (title === 'Topic') continue;
    const mod = section === 'core' ? Number(num) : undefined;
    const livesIn = plain(lives);
    topics.push({
      id: mod ? `core-${mod}` : slug(title),
      title: plain(title),
      appId: appIdFor(livesIn),
      livesIn,
      ...parseStatus(statusCell),
      ...(mod ? { module: mod } : {}),
    });
  }
  return topics;
}
