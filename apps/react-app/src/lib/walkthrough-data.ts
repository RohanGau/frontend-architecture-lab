// Single source for the walkthrough: apps are written here (facts about the repo that no file
// lists in one place); topics are parsed from docs/TRACKER.md so they cannot drift.
import trackerMarkdown from '../../../../docs/TRACKER.md?raw';
import { parseTracker, type WalkApp, type WalkTopic } from './walkthrough';

const REPO = 'https://github.com/RohanGau/frontend-architecture-lab/blob/main';

export const adr = (file: string) => ({
  label: `ADR ${file.slice(0, 4)}`,
  href: `${REPO}/docs/adr/${file}`,
});

export const noteHref = (note: string) => `${REPO}/docs/${note}`;

/** Order is the order of the left column. To add an app, append an entry; see README. */
export const apps: ReadonlyArray<WalkApp> = [
  {
    id: 'react-app',
    title: 'React app',
    kind: 'lab',
    summary:
      'The reference lab app: a React 19 single-page app served by a Cloudflare Worker with static assets. It proves the /lab/<app>/ mount, strict CSP, shadcn/ui and the Web Vitals budgets, and it is this walkthrough.',
    facts: [
      ['Stack', 'React 19, Vite 8, Tailwind 4, shadcn/ui (Radix, cva, lucide)'],
      ['Runtime', 'Cloudflare Worker with static assets'],
      ['Mount', '/lab/react-app/'],
      ['Status', 'Live; stage mirrors it'],
    ],
    url: '/lab/react-app/',
    links: [
      { label: 'README', href: `${REPO}/apps/react-app/README.md` },
      adr('0004-labs-mount-under-lab-path.md'),
      adr('0007-web-vitals-budgets-gate-every-lab.md'),
      adr('0008-walkthrough-layout-lives-in-react-app.md'),
    ],
  },
  {
    id: 'lab-hub',
    title: 'Lab hub',
    kind: 'lab',
    summary:
      'A Worker that owns /lab/. It renders the landing page (live labs, curriculum from TRACKER, ADRs) and the /lab 404. It is not a lab itself: apps opt in with a "lab" manifest in package.json.',
    facts: [
      ['Stack', 'TypeScript, server-rendered HTML, no client JavaScript'],
      ['Runtime', 'Cloudflare Worker'],
      ['Mount', '/lab/'],
      ['Status', 'Live'],
    ],
    url: '/lab/',
    links: [
      { label: 'README', href: `${REPO}/apps/lab-hub/README.md` },
      adr('0005-lab-hub-and-gated-manual-deploy.md'),
    ],
  },
  {
    id: 'frontend-architecture-lab',
    title: 'Frontend Architecture Lab',
    kind: 'repo',
    summary:
      'This repo: topic notes, ADRs, evidence and the small apps above. Topics whose exercise is documentation or needs a new runtime live here; the rest are done in rohan-fullstack-lab and only their notes live here.',
    facts: [
      ['Stack', 'pnpm workspace, TypeScript, Vitest, Lighthouse CI'],
      ['Runtime', 'None (docs and tooling)'],
      ['Source', 'github.com/RohanGau/frontend-architecture-lab'],
      ['Status', 'Active'],
    ],
    url: 'https://github.com/RohanGau/frontend-architecture-lab',
    links: [
      { label: 'Tracker', href: `${REPO}/docs/TRACKER.md` },
      { label: 'Roadmap snapshot', href: `${REPO}/docs/curriculum/roadmap.txt` },
    ],
  },
  {
    id: 'rohan-fullstack-lab',
    title: 'rohan-fullstack-lab',
    kind: 'production',
    summary:
      'The production site and its admin panel. Core-module exercises (browser internals, performance, security, state) improve the real site on branches there; the learning notes stay in this repo.',
    facts: [
      ['Stack', 'Next.js web app, admin panel, API'],
      ['Runtime', 'Cloudflare and Fly'],
      ['Mount', '/'],
      ['Status', 'Production; work happens on branches'],
    ],
    url: 'https://rohangautam.dev/',
    links: [{ label: 'Repository', href: 'https://github.com/RohanGau/rohan-fullstack-lab' }],
  },
  {
    id: 'js-fundamentals',
    title: 'JS fundamentals',
    kind: 'reference',
    summary:
      'Sibling repo with pure JavaScript and TypeScript reference implementations, patterns and a playground. A reference entry: no tracker topics live there.',
    facts: [
      ['Stack', 'TypeScript, Vitest, shadcn/ui playground'],
      ['Runtime', 'Static playground on Cloudflare'],
      ['Mount', '/js/'],
      ['Status', 'Live'],
    ],
    url: '/js/',
    links: [{ label: 'Repository', href: 'https://github.com/RohanGau/js-fundamentals' }],
  },
  {
    id: 'data-structure-and-algorithm',
    title: 'Data structures and algorithms',
    kind: 'reference',
    summary:
      'Sibling repo with solved problems, tests and visualizers. A reference entry: no tracker topics live there.',
    facts: [
      ['Stack', 'TypeScript, Vitest, shadcn/ui playground'],
      ['Runtime', 'Static playground on Cloudflare'],
      ['Mount', '/dsa/'],
      ['Status', 'Live'],
    ],
    url: '/dsa/',
    links: [
      { label: 'Repository', href: 'https://github.com/RohanGau/data-structure-and-algorithm' },
    ],
  },
];

export const topics: ReadonlyArray<WalkTopic> = parseTracker(trackerMarkdown);
