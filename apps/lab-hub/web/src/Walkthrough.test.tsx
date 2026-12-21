// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { WALKTHROUGH } from '../../src/modules/walkthrough/index.ts';
import type { WalkData, WalkEntry } from '../../src/modules/walkthrough/index.ts';
import { ErrorBoundary } from './ErrorBoundary';
import { EMPTY_STATE, readHubState, type HubState } from './hub-state';
import { Walkthrough } from './Walkthrough';

const published = ['react-app'];
const state: HubState = { published, env: 'production' };
const ui = (s: HubState = state, data: WalkData = WALKTHROUGH) => (
  <Walkthrough data={data} state={s} />
);
const entry = (id: string): WalkEntry => {
  const e = WALKTHROUGH.entries.find((x) => x.id === id);
  if (!e) throw new Error(`no entry ${id}`);
  return e;
};
const nav = () => screen.getByRole('navigation', { name: 'Practice apps' });
const noColor = { rules: { 'color-contrast': { enabled: false } } };

beforeEach(() => {
  window.location.hash = '';
});

describe('landmarks', () => {
  it('has one main, a labelled nav, a labelled aside and a single h1', () => {
    render(ui());
    const main = screen.getByRole('main');
    const first = WALKTHROUGH.entries[0]!;

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(within(main).getByRole('heading', { level: 1, name: first.title })).toBeInTheDocument();
    expect(nav()).toBeInTheDocument();
    expect(
      screen.getByRole('complementary', { name: `Topics for ${first.title}` })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('main')).toHaveLength(1);
  });

  it('lists one nav link per entry, in data order, and marks the current one', () => {
    render(ui());
    const links = within(nav()).getAllByRole('link');
    expect(links.map((l) => within(l).getAllByText(/./)[0]?.textContent)).toEqual(
      WALKTHROUGH.entries.map((e) => e.title)
    );
    expect(links[0]).toHaveAttribute('aria-current', 'page');
    expect(links.filter((l) => l.hasAttribute('aria-current'))).toHaveLength(1);
  });

  it('groups apps, planned apps and other topics as labelled lists', () => {
    render(ui());
    for (const name of ['Practice apps', 'Planned apps', 'Other topics']) {
      expect(within(nav()).getByRole('list', { name })).toBeInTheDocument();
    }
  });

  it('keeps lab-hub out of the nav and lists it under About this hub', () => {
    render(ui());
    expect(within(nav()).queryByText(/lab hub|lab-hub/i)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About this hub' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /walkthrough lives in the lab hub/i })
    ).toBeInTheDocument();
  });
});

describe('selecting an app', () => {
  it('updates the middle and right columns and the URL hash', async () => {
    const user = userEvent.setup();
    render(ui());

    await user.click(within(nav()).getByRole('link', { name: /Practised in the production repo/ }));

    expect(window.location.hash).toBe('#/app/production-repo');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Practised in the production repo' })
    ).toBeInTheDocument();
    const aside = screen.getByRole('complementary', {
      name: 'Topics for Practised in the production repo',
    });
    expect(within(aside).getByText(/Browser internals/)).toBeInTheDocument();
    expect(within(aside).queryByText(/Pragmatic software architecture/)).not.toBeInTheDocument();
  });

  it('opens the entry named in the hash and rewrites unknown or malformed ids', () => {
    window.location.hash = '#/app/astro-replicate';
    const { unmount } = render(ui());
    expect(screen.getByRole('heading', { level: 1, name: /Astro replicate/ })).toBeInTheDocument();
    unmount();

    for (const hash of ['#/app/nope', '#/app/%E0']) {
      window.location.hash = hash;
      const view = render(ui());
      expect(
        screen.getByRole('heading', { level: 1, name: WALKTHROUGH.entries[0]!.title })
      ).toBeInTheDocument();
      expect(window.location.hash).toBe(`#/app/${WALKTHROUGH.entries[0]!.id}`);
      view.unmount();
    }
  });

  it('shows an empty state instead of a blank page when there are no entries', () => {
    render(ui(state, { ...WALKTHROUGH, entries: [] }));
    expect(screen.getByRole('heading', { level: 1, name: 'No apps to show' })).toBeInTheDocument();
  });

  it('skip link moves focus to the overview without changing the selected app', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/app/astro-faux-spa';
    render(ui());

    await user.click(screen.getByRole('link', { name: 'Skip to content' }));

    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('#/app/astro-faux-spa');
  });

  it("shows the app's own practice focus first in the right column, then its tracker topics", () => {
    render(ui());
    const aside = screen.getByRole('complementary', { name: 'Topics for React app' });
    expect(within(aside).getByText('Baseline Vite + React 19 Worker')).toBeInTheDocument();
    expect(within(aside).getByText('What this app practises')).toBeInTheDocument();
  });

  it('shows a planned app with the topics TRACKER assigns to it', () => {
    window.location.hash = '#/app/local-first-sync';
    render(ui());
    const aside = screen.getByRole('complementary', { name: /Topics for Local-first sync/ });
    expect(within(aside).getByText(/TanStack DB, local-first sync/)).toBeInTheDocument();
  });
});

describe('Open app action', () => {
  it('is the first focusable element in the middle column and points at /lab/<folder>/', async () => {
    const user = userEvent.setup();
    render(ui());
    const main = screen.getByRole('main');
    const open = within(main).getAllByRole('link')[0]!;

    expect(open).toHaveTextContent('Open React app');
    expect(open).toHaveAttribute('href', '/lab/react-app/');
    expect(open).not.toHaveAttribute('target');

    // The nav comes first in the DOM; after its last link the next tab stop is Open app.
    const links = within(nav()).getAllByRole('link');
    links[links.length - 1]!.focus();
    await user.tab();
    expect(open).toHaveFocus();
  });

  it('is disabled with the reason for a planned app', () => {
    window.location.hash = '#/app/module-federation-spike';
    render(ui());

    const button = screen.getByRole('button', { name: 'Open Module federation spike' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleDescription(/Planned: the folder does not exist yet/);
    expect(screen.queryByRole('link', { name: /Open Module federation spike/ })).toBeNull();
  });

  it('is disabled for an app that is not in the last gated deploy', () => {
    render(ui({ published: [], env: 'production' }));

    const button = screen.getByRole('button', { name: 'Open React app' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleDescription(/not in the last gated deploy/);
    expect(within(nav()).getByText('offline')).toBeInTheDocument();
  });

  it('opens a topics-only entry in a new tab safely', () => {
    window.location.hash = '#/app/production-repo';
    render(ui());

    const open = within(screen.getByRole('main')).getAllByRole('link')[0]!;
    expect(open).toHaveAttribute('href', 'https://github.com/RohanGau/rohan-fullstack-lab');
    expect(open).toHaveAttribute('rel', 'noopener noreferrer');
    expect(open).toHaveAttribute('target', '_blank');
  });

  it('marks stage', () => {
    render(ui({ published, env: 'stage' }));
    expect(screen.getByText('stage')).toBeInTheDocument();
  });
});

describe('hub state block', () => {
  const withBlock = (text: string) => {
    const doc = document.implementation.createHTMLDocument('x');
    const el = doc.createElement('script');
    el.id = 'hub-state';
    el.type = 'application/json';
    el.textContent = text;
    doc.body.append(el);
    return doc;
  };

  it('reads published apps and env, and falls back to empty on bad data', () => {
    expect(readHubState(withBlock('{"published":["a",3],"env":"stage"}'))).toEqual({
      published: ['a'],
      env: 'stage',
    });
    expect(readHubState(withBlock('{nope'))).toEqual(EMPTY_STATE);
    expect(readHubState(document.implementation.createHTMLDocument('y'))).toEqual(EMPTY_STATE);
  });
});

describe('ErrorBoundary', () => {
  it('replaces a crashed tree with an alert and recovers on Try again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    let fail = true;
    function Flaky() {
      if (fail) throw new Error('boom');
      return <p>recovered</p>;
    }
    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/Something went wrong.*boom/);
    expect(screen.getByRole('link', { name: 'Lab index' })).toHaveAttribute('href', '/lab/');
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('recovered')).toBeInTheDocument();
  });
});

describe('axe audit (WCAG 2 A/AA rules; color contrast is covered by Lighthouse in pnpm vitals)', () => {
  it.each([
    'react-app',
    'module-federation-spike',
    'docs',
    'production-repo',
    'browser-engineering',
  ])('has no violations for #/app/%s', async (id) => {
    expect(entry(id)).toBeDefined();
    window.location.hash = `#/app/${id}`;
    const { container } = render(ui());
    expect((await axe(container, noColor)).violations).toEqual([]);
  });

  it('has no violations for an unavailable app and on stage', async () => {
    const { container } = render(ui({ published: [], env: 'stage' }));
    expect((await axe(container, noColor)).violations).toEqual([]);
  });
});
