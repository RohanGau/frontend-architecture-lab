// The 25 curriculum topics: a stable URL slug for each TRACKER row and the roadmap section it
// reads. Slugs follow the start-topic skill (app name if TRACKER names one, else short kebab-case)
// and equal the note file name, docs/topics/<slug>.md. The site build fails if this list and
// TRACKER or the roadmap drift apart (content/index.ts, content.test.ts).

export type TopicGroup = 'core' | 'special';
export type TopicDef = {
  slug: string;
  group: TopicGroup;
  /** Exact "Topic" cell of the TRACKER row. */
  tracker: string;
  /** Roadmap header prefix: `Module <n>` or the start of `Special Topic: <title>`. */
  roadmap: string;
};

const core = (slug: string, tracker: string, n: number): TopicDef => ({
  slug,
  group: 'core',
  tracker,
  roadmap: `Module ${n}`,
});
const special = (slug: string, tracker: string, roadmap: string): TopicDef => ({
  slug,
  group: 'special',
  tracker,
  roadmap: `Special Topic: ${roadmap}`,
});

export const TOPICS: readonly TopicDef[] = [
  core('browser-internals', 'Browser internals & rendering pipeline', 1),
  core('component-design', 'Component design & UI architecture', 2),
  core('state-management', 'State management architecture', 3),
  core('rendering-strategies', 'Routing, rendering strategies & fetching', 4),
  core('build-tooling', 'Build systems, bundling & tooling', 5),
  core('core-web-vitals', 'Performance engineering & Core Web Vitals', 6),
  core('security-a11y-testing', 'Security, accessibility & testing', 7),
  core('module-federation-spike', 'Scalable systems & micro-frontends', 8),
  special(
    'pragmatic-architecture',
    'Pragmatic software architecture ("just enough")',
    'Pragmatic Software Architecture'
  ),
  special('browser-engineering', 'Web Browser Engineering, part 1', 'Web Browser Engineering'),
  special('birds-and-frogs', 'Birds and frogs', 'Birds and Frogs'),
  special(
    'complexity-audit',
    'Building software is a losing game',
    'Building Software is a Losing Game'
  ),
  special('astro-faux-spa', 'Astro + shared element / view transitions', 'Experiments with Astro'),
  special(
    'astro-replicate',
    'AI web apps with Replicate, Astro & Preact',
    'Building AI-Powered Web Apps'
  ),
  special('web-sustainability', 'Web sustainability & bundle size', 'Web Sustainability'),
  special('maxi-ferreira', 'Maxi Ferreira synthesis', "Maxi Ferreira's Blog Synthesis"),
  special(
    'frontend-fundamentals',
    'Fundamentals of frontend architecture (4 stages)',
    'Fundamentals of Frontend Architecture (4-Stage'
  ),
  special(
    'least-worst-architecture',
    'The least worst architecture',
    'The Least Worst Architecture'
  ),
  special(
    'c4-visualization',
    'Visualizing frontend architecture (C4)',
    'Visualizing Frontend Architecture'
  ),
  special('modular-monoliths', 'Modular monoliths & module boundaries', 'Modular Monoliths'),
  special('lighthouse-user-flows', 'Lighthouse user flows', 'Automated Web Performance'),
  special('local-first-sync', 'TanStack DB, local-first sync', 'Local-First State'),
  special(
    'riskstorming',
    'Riskstorming & designing for change',
    'Fundamentals of Frontend Architecture — Riskstorming'
  ),
  special('dom-depth', 'How deep is your DOM?', 'How Deep is Your DOM?'),
  special(
    'rsc-donut-components',
    'RSC composition & donut components',
    'Component Composition with React Server Components'
  ),
];
