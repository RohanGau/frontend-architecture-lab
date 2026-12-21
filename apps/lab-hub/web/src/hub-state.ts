/** Facts only the Worker knows at request time, embedded as a JSON block (never executed). */
export type HubState = { published: string[]; env: 'production' | 'stage' };

export const EMPTY_STATE: HubState = { published: [], env: 'production' };

export function readHubState(doc: Document = document): HubState {
  const raw = doc.getElementById('hub-state')?.textContent;
  if (!raw) return EMPTY_STATE;
  try {
    const data = JSON.parse(raw) as Partial<HubState>;
    return {
      published: Array.isArray(data.published)
        ? data.published.filter((s): s is string => typeof s === 'string')
        : [],
      env: data.env === 'stage' ? 'stage' : 'production',
    };
  } catch {
    return EMPTY_STATE;
  }
}
