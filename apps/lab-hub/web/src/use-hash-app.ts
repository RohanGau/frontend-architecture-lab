import { useEffect, useSyncExternalStore } from 'react';

const PREFIX = '#/app/';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const read = () => window.location.hash;
const readServer = () => '';

function decode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return ''; // A malformed escape such as `%E0` is an unknown id, not a crash.
  }
}

export const appHash = (id: string) => `${PREFIX}${encodeURIComponent(id)}`;

/**
 * Selected entry id from the URL hash `#/app/<id>`; falls back to the first id. No router needed.
 * An unknown `#/app/<id>` is replaced with the fallback's hash so the URL matches the page.
 */
export function useHashApp(ids: ReadonlyArray<string>): string {
  const hash = useSyncExternalStore(subscribe, read, readServer);
  const wanted = hash.startsWith(PREFIX) ? decode(hash.slice(PREFIX.length)) : '';
  const selected = ids.includes(wanted) ? wanted : (ids[0] ?? '');
  const stale = hash.startsWith(PREFIX) && wanted !== selected && selected !== '';

  useEffect(() => {
    if (stale) window.history.replaceState(window.history.state, '', appHash(selected));
  }, [stale, selected]);

  return selected;
}
