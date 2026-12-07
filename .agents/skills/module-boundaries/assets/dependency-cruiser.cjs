/** Modular-monolith rules for one app. Copied from .agents/skills/module-boundaries. */
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Modules must form a DAG.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'only-public-api',
      severity: 'error',
      comment: 'Import another module only through its index.ts.',
      from: { path: '^src/modules/([^/]+)/' },
      to: {
        path: '^src/modules/[^/]+/.+',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\.(ts|tsx)$'],
      },
    },
    {
      name: 'shared-is-leaf',
      severity: 'error',
      comment: 'shared/ holds glue only and must not depend on domain modules.',
      from: { path: '^src/shared/' },
      to: { path: '^src/modules/' },
    },
    {
      name: 'no-orphans',
      severity: 'warn',
      from: {
        orphan: true,
        pathNot: ['\\.d\\.ts$', '(^|/)\\.[^/]+\\.(js|cjs|mjs|ts)$', '\\.(test|spec)\\.(ts|tsx)$'],
      },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require'] },
  },
};
