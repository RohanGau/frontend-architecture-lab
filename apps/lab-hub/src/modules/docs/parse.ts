// Pure parsers for the repo docs. Used by scripts/gen-docs.mjs at build time, never at request time.

export const STATUSES = ['todo', 'in progress', 'done'] as const;
export type Status = (typeof STATUSES)[number];

/** One TRACKER row. `where` and `extra` keep their inline markdown (code spans, links). */
export type Topic = { title: string; where: string; status: Status; extra: string; n?: string };
export type Decision = { id: string; title: string; status: string; path: string };
export type Docs = { core: Topic[]; special: Topic[]; decisions: Decision[] };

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

function toTopic(title: string, where: string, statusCell: string, n?: string): Topic {
  const status = STATUSES.find((s) => statusCell === s || statusCell.startsWith(`${s} `));
  if (!status) throw new Error(`TRACKER: unknown status "${statusCell}" for "${title}"`);
  const extra = statusCell.slice(status.length).trim();
  return n === undefined ? { title, where, status, extra } : { title, where, status, extra, n };
}

export function parseTracker(md: string): Pick<Docs, 'core' | 'special'> {
  const core = tableRows(md, 'Core modules').map(([n = '', title = '', where = '', s = '']) =>
    toTopic(title, where, s, n)
  );
  const special = tableRows(md, 'Special topics').map(([title = '', where = '', s = '']) =>
    toTopic(title, where, s)
  );
  return { core, special };
}

/** ADR files look like `0004-some-title.md` with `status:` frontmatter and one `# Title`. */
export function parseAdr(file: string, md: string): Decision {
  const id = /^(\d{4})-/.exec(file)?.[1];
  const title = /^# (.+)$/m.exec(md)?.[1]?.trim();
  if (!id || !title) throw new Error(`ADR ${file}: needs a NNNN- file name and a "# Title"`);
  const status = /^status:\s*(.+)$/m.exec(md)?.[1]?.trim() ?? 'unknown';
  return { id, title, status, path: `docs/adr/${file}` };
}
