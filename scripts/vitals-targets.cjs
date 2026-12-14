// Pages the Web Vitals gate measures: the /lab/ hub plus every lab app, each served from its
// production build on its own local port. Shared by vitals-serve.mjs and lighthouserc.cjs.
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const HUB_PORT = 4400;

function labDirs() {
  const apps = join(root, 'apps');
  return readdirSync(apps)
    .filter((d) => d !== 'lab-hub' && existsSync(join(apps, d, 'package.json')))
    .filter((d) => JSON.parse(readFileSync(join(apps, d, 'package.json'), 'utf8')).lab)
    .sort();
}

function targets() {
  const apps = labDirs().map((dir, i) => ({
    dir,
    port: HUB_PORT + 1 + i,
    url: `http://localhost:${HUB_PORT + 1 + i}/lab/${dir}/`,
  }));
  return { hub: { port: HUB_PORT, url: `http://localhost:${HUB_PORT}/lab/` }, apps };
}

module.exports = { root, targets };
