// @vitest-environment jsdom
/// <reference lib="dom" />
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { handle } from './worker.ts';

const apps = JSON.stringify([{ slug: 'react-app', title: 'React app', topic: 'Baseline' }]);

// jsdom does no layout, so color-contrast is off here; Lighthouse in `pnpm vitals` covers it (ADR-0007).
const audit = async (path: string) => {
  const res = await handle(new Request(`https://rohangautam.dev${path}`), { LAB_APPS: apps });
  const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
  return axe(doc.documentElement, { rules: { 'color-contrast': { enabled: false } } });
};

describe('lab-hub accessibility (axe)', () => {
  it('/lab/ has no violations', async () => {
    expect((await audit('/lab/')).violations).toEqual([]);
  });

  it('the /lab 404 page has no violations', async () => {
    expect((await audit('/lab/nope')).violations).toEqual([]);
  });
});
