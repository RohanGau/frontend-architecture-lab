export type LabApp = { slug: string; title: string; topic?: string };

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

/** Reads the LAB_APPS var. Bad entries are dropped so one typo cannot take /lab down. */
export function parseLabApps(raw: unknown): LabApp[] {
  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  const apps: LabApp[] = [];
  for (const item of data as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const { slug, title, topic } = item as Record<string, unknown>;
    if (typeof slug !== 'string' || !SLUG.test(slug)) continue;
    if (typeof title !== 'string' || title.trim() === '') continue;
    apps.push(typeof topic === 'string' && topic ? { slug, title, topic } : { slug, title });
  }
  return apps.sort((a, b) => a.slug.localeCompare(b.slug));
}

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );

const page = (title: string, body: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${escape(title)}</title>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

export function renderIndex(apps: LabApp[]): string {
  const list =
    apps.length === 0
      ? '<p>No lab is live yet.</p>'
      : `<ul>\n${apps
          .map(
            (a) =>
              `<li><a href="/lab/${a.slug}/">${escape(a.title)}</a>${
                a.topic ? ` <small>(${escape(a.topic)})</small>` : ''
              }</li>`
          )
          .join('\n')}\n</ul>`;
  return page(
    'Frontend architecture lab',
    `<h1>Frontend architecture lab</h1>
<p>Experiments from a frontend architecture curriculum. Each one is a separate app.</p>
${list}
<p><a href="/">Back to rohangautam.dev</a></p>`
  );
}

export function renderNotFound(path: string): string {
  return page(
    'Lab not found',
    `<h1>Lab not found</h1>
<p>Nothing is published at <code>${escape(path)}</code>.</p>
<p><a href="/lab/">See all labs</a></p>`
  );
}
