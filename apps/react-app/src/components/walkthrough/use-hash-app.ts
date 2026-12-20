import { useSyncExternalStore } from 'react';

const PREFIX = '#/app/';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const read = () => window.location.hash;
const readServer = () => '';

/** Selected app id from the URL hash `#/app/<id>`; falls back to the first id. No router needed. */
export function useHashApp(ids: ReadonlyArray<string>): string {
  const hash = useSyncExternalStore(subscribe, read, readServer);
  const wanted = hash.startsWith(PREFIX) ? decodeURIComponent(hash.slice(PREFIX.length)) : '';
  return ids.includes(wanted) ? wanted : (ids[0] ?? '');
}

export const appHash = (id: string) => `${PREFIX}${encodeURIComponent(id)}`;
