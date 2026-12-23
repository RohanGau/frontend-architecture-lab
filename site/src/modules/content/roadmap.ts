// Turns docs/curriculum/roadmap.txt (a plain-text export of the Google Doc) into Markdown.
// Two shapes: a full section ("Module 1: ..." or "Special Topic: ...") with known subheadings and
// "* " bullets, and the overview table, which is the only source for modules 2 to 8.

export type RoadmapSection = { header: string; lines: string[] };
export type ModuleSummary = { n: number; title: string; terms: string[]; practice: string };
export type Roadmap = { sections: RoadmapSection[]; modules: ModuleSummary[] };

const SECTION = /^(Module \d+: .+|Special Topic: .+)$/;
const SUBHEADINGS: Record<string, string> = {
  'What This Topic Covers': 'What this topic covers',
  'Key Terminology Glossary': 'Key terms',
  'Sub-Topics & Study Breakdown': 'Sub-topics',
  'Hands-On Practice Task (On Your System)': 'Practice tasks',
};

/** Splits on commas outside parentheses: "A, B (c, d), E" -> ["A", "B (c, d)", "E"]. */
export function splitTerms(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export function parseRoadmap(text: string): Roadmap {
  const lines = text.split('\n').map((l) => l.trim());
  const sections: RoadmapSection[] = [];
  for (const line of lines) {
    if (SECTION.test(line)) sections.push({ header: line, lines: [] });
    else sections.at(-1)?.lines.push(line);
  }

  const modules: ModuleSummary[] = [];
  const head = lines.indexOf('Module #');
  if (head !== -1) {
    const cells = lines.slice(head + 4).filter(Boolean);
    for (let i = 0; i + 3 < cells.length; i += 4) {
      const m = /^Module (\d+)$/.exec(cells[i] ?? '');
      if (!m) break;
      modules.push({
        n: Number(m[1]),
        title: cells[i + 1] ?? '',
        terms: splitTerms(cells[i + 2] ?? ''),
        practice: cells[i + 3] ?? '',
      });
    }
  }
  return { sections, modules };
}

/** Plain text to Markdown text: nothing in the export may become HTML, links or emphasis. */
export const escapeMd = (s: string): string =>
  s.replaceAll('$\\rightarrow$', '→').replace(/[\\`*_[\]<>|~#]/g, '\\$&');

function bullet(item: string): string {
  const m = /^([^:]{1,100}):\s+(.+)$/.exec(item);
  return m ? `- **${escapeMd(m[1] ?? '')}:** ${escapeMd(m[2] ?? '')}` : `- ${escapeMd(item)}`;
}

/** A full roadmap section as Markdown; its subheadings become `##`. */
export function sectionMarkdown(section: RoadmapSection): string {
  const out: string[] = [];
  for (const line of section.lines) {
    if (!line) continue;
    const sub = SUBHEADINGS[line];
    if (sub) out.push(`## ${sub}`);
    else if (line.startsWith('* ')) out.push(bullet(line.slice(2)));
    else out.push(escapeMd(line));
    out.push('');
  }
  // Consecutive bullets form one list: drop the blank line between two "- " items.
  return out
    .join('\n')
    .replace(/^(- .*)\n\n(?=- )/gm, '$1\n')
    .trim();
}

/** A module that only has an overview-table row. */
export function summaryMarkdown(m: ModuleSummary): string {
  return [
    '## What this topic covers',
    '',
    `${escapeMd(m.title)}. The roadmap has the overview row for this module only; the full section is not written yet.`,
    '',
    '## Key terms',
    '',
    ...m.terms.map((t) => `- ${escapeMd(t)}`),
    '',
    '## Practice tasks',
    '',
    `- ${escapeMd(m.practice)}`,
  ].join('\n');
}

/** Markdown for a topic: its full section if the roadmap has one, else the overview row. */
export function topicCurriculum(roadmap: Roadmap, key: string): string | undefined {
  const section = roadmap.sections.find(
    (s) => s.header.startsWith(`${key}:`) || (key.startsWith('Special') && s.header.startsWith(key))
  );
  if (section) return sectionMarkdown(section);
  const n = /^Module (\d+)$/.exec(key)?.[1];
  const summary = n ? roadmap.modules.find((m) => m.n === Number(n)) : undefined;
  return summary ? summaryMarkdown(summary) : undefined;
}

/** The roadmap's own title for a topic, e.g. "How Deep is Your DOM? — DOM Tree Depth...". */
export function roadmapTitle(roadmap: Roadmap, key: string): string | undefined {
  const section = roadmap.sections.find(
    (s) => s.header.startsWith(`${key}:`) || (key.startsWith('Special') && s.header.startsWith(key))
  );
  if (section) return section.header.replace(/^(Module \d+|Special Topic):\s*/, '');
  const n = /^Module (\d+)$/.exec(key)?.[1];
  return n ? roadmap.modules.find((m) => m.n === Number(n))?.title : undefined;
}
