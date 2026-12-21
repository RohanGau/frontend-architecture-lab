// Shared by check-labs.mjs, lab-deploy.mjs and smoke.mjs. A lab app is any apps/<dir> whose
// package.json has a "lab" manifest; the folder name is its URL segment: rohangautam.dev/lab/<dir>/.
// The docs site in site/ owns /lab/ itself (docs/adr/0010).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = { dir: 'site', name: 'lab-site', path: join(root, 'site') };
/** URL segments under /lab/ that the docs site uses, so no lab app may take them as its folder name. */
export const RESERVED = ['docs', '404'];
export const HOSTS = { prod: 'rohangautam.dev', stage: 'stage.rohangautam.dev' };

export function labApps() {
  const appsDir = join(root, 'apps');
  if (!existsSync(appsDir)) return [];
  return readdirSync(appsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(appsDir, d.name, 'package.json')))
    .map((d) => ({
      dir: d.name,
      path: join(appsDir, d.name),
      pkg: JSON.parse(readFileSync(join(appsDir, d.name, 'package.json'), 'utf8')),
    }))
    .filter((a) => a.pkg.lab !== undefined);
}
