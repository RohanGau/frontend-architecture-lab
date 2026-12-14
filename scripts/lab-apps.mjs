// Shared by check-labs.mjs and lab-deploy.mjs. A lab app is any apps/<dir> whose package.json
// has a "lab" manifest; the folder name is its URL segment: rohangautam.dev/lab/<dir>/.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const HUB = 'lab-hub';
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
    .filter((a) => a.dir !== HUB && a.pkg.lab !== undefined);
}
