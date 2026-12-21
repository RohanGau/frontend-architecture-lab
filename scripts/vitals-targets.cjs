// Pages the Web Vitals gate measures: the /lab/ docs site (home plus its longest kind of page, a
// topic with notes) and every lab app, each served from its production build on its own local port.
// Shared by vitals-serve.mjs and lighthouserc.cjs.
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const SITE_PORT = 4400;

function labDirs() {
  const apps = join(root, 'apps');
  return readdirSync(apps)
    .filter((d) => existsSync(join(apps, d, 'package.json')))
    .filter((d) => JSON.parse(readFileSync(join(apps, d, 'package.json'), 'utf8')).lab)
    .sort();
}

function targets() {
  const apps = labDirs().map((dir, i) => ({
    dir,
    port: SITE_PORT + 1 + i,
    url: `http://localhost:${SITE_PORT + 1 + i}/lab/${dir}/`,
  }));
  const site = `http://localhost:${SITE_PORT}/lab/`;
  return {
    site: {
      port: SITE_PORT,
      urls: [site, `${site}docs/topics/least-worst-architecture/`],
    },
    apps,
  };
}

module.exports = { root, targets };
