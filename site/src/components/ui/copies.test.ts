import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The site uses the same shadcn files as apps/react-app (docs/CONVENTIONS.md, "UI library");
// `pnpm consistency` pins react-app across repos, this pins the site to react-app.
const COPIES = ['components/ui/badge.tsx', 'lib/utils.ts', 'styles/theme.css'];
const read = (root: string, file: string) =>
  readFileSync(new URL(`${root}${file}`, import.meta.url), 'utf8');

describe('shadcn copies', () => {
  it.each(COPIES)('%s matches apps/react-app', (file) => {
    expect(read('../../', file)).toBe(read('../../../../apps/react-app/src/', file));
  });
});
