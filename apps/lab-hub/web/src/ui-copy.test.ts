// The shadcn files are copied, not shared, and `pnpm consistency` pins react-app's copy to the other
// repos. This pins the hub's copy to react-app's, so all of them stay byte-identical (ADR-0010).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const here = join(__dirname);
const reactApp = join(__dirname, '../../../react-app/src');
const read = (root: string, rel: string) => readFileSync(join(root, rel));

describe('shadcn/ui copy in the hub', () => {
  const files = [
    ...readdirSync(join(here, 'components/ui')).map((f) => `components/ui/${f}`),
    'lib/utils.ts',
    'styles/theme.css',
  ];

  it('has files to compare', () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files)('%s is byte-identical to apps/react-app/src', (rel) => {
    expect(existsSync(join(reactApp, rel)), `react-app has ${rel}`).toBe(true);
    expect(read(here, rel).equals(read(reactApp, rel))).toBe(true);
  });
});
