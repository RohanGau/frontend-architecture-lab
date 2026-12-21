// File names of the built walkthrough SPA (web/), written by the web build into assets.gen.ts.
export { WEB_ASSETS } from './assets.gen.ts';

/** Public path prefix of every built file; also the Vite `base` and the dir under dist-web. */
export const ASSET_PREFIX = '/lab/assets/';

const TYPES: Record<string, string> = {
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
};

/** Content type for a built file, or null when the name is not one the hub serves. */
export function assetType(pathname: string): string | null {
  if (!pathname.startsWith(ASSET_PREFIX)) return null;
  const m = /^([\w-]+(?:\.[\w-]+)*)\.(js|css)$/.exec(pathname.slice(ASSET_PREFIX.length));
  return m?.[2] ? (TYPES[m[2]] ?? null) : null;
}
