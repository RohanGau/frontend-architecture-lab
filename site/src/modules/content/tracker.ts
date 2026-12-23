// Pure parsers for docs/TRACKER.md and docs/adr/*.md (moved from apps/lab-hub, ADR-0010).

export const STATUSES = ['todo', 'in progress', 'done'] as const;
export type Status = (typeof STATUSES)[number];

/** One TRACKER row. `where` keeps its inline markdown (code spans, links). */
export type TrackerRow = { title: string; where: string; status: Status; n?: string };
export type Tracker = { core: TrackerRow[]; special: TrackerRow[] };
export type AdrMeta = { id: string; title: string; status: string; file: string };

function tableRows(md: string, heading: string): string[][] {
  const lines = md.split('\n');
  const start = lines.indexOf(`## ${heading}`);
  if (start === -1) throw new Error(`TRACKER: missing "## ${heading}"`);
  const rows: string[][] = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    if (!line.startsWith('|')) continue;
    const cells = line
      .slice(1, line.endsWith('|') ? -1 : undefined)
      .split('|')
      .map((c) => c.trim());
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    rows.push(cells);
  }
  return rows.slice(1); // drop the header row
}

function toRow(title: string, where: string, statusCell: string, n?: string): TrackerRow {
  const status = STATUSES.find((s) => statusCell === s || statusCell.startsWith(`${s} `));
  if (!status) throw new Error(`TRACKER: unknown status "${statusCell}" for "${title}"`);
  return n === undefined ? { title, where, status } : { title, where, status, n };
}

export function parseTracker(md: string): Tracker {
  const core = tableRows(md, 'Core modules').map(([n = '', title = '', where = '', s = '']) =>
    toRow(title, where, s, n)
  );
  const special = tableRows(md, 'Special topics').map(([title = '', where = '', s = '']) =>
    toRow(title, where, s)
  );
  return { core, special };
}

/** ADR files look like `0004-some-title.md` with `status:` frontmatter and one `# Title`. */
export function parseAdr(file: string, md: string): AdrMeta {
  const id = /^(\d{4})-/.exec(file)?.[1];
  const title = /^# (.+)$/m.exec(md)?.[1]?.trim();
  if (!id || !title) throw new Error(`ADR ${file}: needs a NNNN- file name and a "# Title"`);
  const status = /^status:\s*(.+)$/m.exec(md)?.[1]?.trim() ?? 'unknown';
  return { id, title, status, file };
}

/** Removes a leading `---` frontmatter block. */
export const stripFrontmatter = (md: string): string => md.replace(/^---\n[\s\S]*?\n---\n/, '');
