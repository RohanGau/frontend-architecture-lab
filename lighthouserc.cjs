// Web Vitals gate (docs/adr/0007). Lighthouse mobile defaults: Moto G-class CPU and slow 4G,
// simulated. Median of 3 runs per page. Budgets use the Core Web Vitals "good" thresholds;
// TBT stands in for INP because a lab run has no real user input.
const { targets } = require('./scripts/vitals-targets.cjs');

const { site, apps } = targets();

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node scripts/vitals-serve.mjs',
      startServerReadyPattern: 'vitals: ready',
      startServerReadyTimeout: 120000,
      url: [...site.urls, ...apps.map((a) => a.url)],
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox' },
    },
    assert: {
      assertions: {
        'largest-contentful-paint': [
          'error',
          { maxNumericValue: 2500, aggregationMethod: 'median-run' },
        ],
        'cumulative-layout-shift': [
          'error',
          { maxNumericValue: 0.1, aggregationMethod: 'median-run' },
        ],
        'total-blocking-time': ['error', { maxNumericValue: 200, aggregationMethod: 'median-run' }],
        'first-contentful-paint': [
          'warn',
          { maxNumericValue: 1800, aggregationMethod: 'median-run' },
        ],
        'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
        'dom-size-insight': ['warn', { maxNumericValue: 800 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './reports/vitals' },
  },
};
