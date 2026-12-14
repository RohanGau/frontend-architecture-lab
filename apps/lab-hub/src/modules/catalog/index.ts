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
