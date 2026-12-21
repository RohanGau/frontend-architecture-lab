import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import tracker from '../../../docs/TRACKER.md?raw';
import packageJson from '../package.json?raw';
import { axe } from 'vitest-axe';
import { App } from './App';
import { ErrorBoundary } from '@/components/app/ErrorBoundary';
import { WalkthroughLayout } from '@/components/walkthrough/WalkthroughLayout';
import { apps, topics } from '@/lib/walkthrough-data';
import { parseTracker, type WalkApp } from '@/lib/walkthrough';

beforeEach(() => {
  window.location.hash = '';
});

describe('App landmarks', () => {
  it('has one main, a labelled nav, a labelled aside and a single h1', () => {
    render(<App />);

    const main = screen.getByRole('main');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(within(main).getByRole('heading', { level: 1, name: 'React app' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Apps' })).toBeInTheDocument();
    expect(
      screen.getByRole('complementary', { name: /topics for react app/i })
    ).toBeInTheDocument();
  });

  it('lists every app title in the left nav and marks the current one', () => {
    render(<App />);

    const links = within(screen.getByRole('navigation', { name: 'Apps' })).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(apps.map((a) => a.title));
    expect(links[0]).toHaveAttribute('aria-current', 'page');
  });
});

describe('selecting an app', () => {
  it('updates the middle and right columns and the URL hash', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('link', { name: 'rohan-fullstack-lab' }));

    expect(window.location.hash).toBe('#/app/rohan-fullstack-lab');
    expect(
      screen.getByRole('heading', { level: 1, name: 'rohan-fullstack-lab' })
    ).toBeInTheDocument();
    const aside = screen.getByRole('complementary', { name: /topics for rohan-fullstack-lab/i });
    expect(within(aside).getByText(/Browser internals/)).toBeInTheDocument();
    expect(within(aside).queryByText(/Pragmatic software architecture/)).not.toBeInTheDocument();
  });

  it('opens the app named in the hash and ignores unknown ids', () => {
    window.location.hash = '#/app/lab-hub';
    const { unmount } = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Lab hub' })).toBeInTheDocument();
    unmount();

    window.location.hash = '#/app/nope';
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'React app' })).toBeInTheDocument();
  });

  it('rewrites an unknown or malformed app hash to the app it shows', () => {
    for (const hash of ['#/app/nope', '#/app/%E0']) {
      window.location.hash = hash;
      const { unmount } = render(<App />);
      expect(screen.getByRole('heading', { level: 1, name: 'React app' })).toBeInTheDocument();
      expect(window.location.hash).toBe('#/app/react-app');
      unmount();
    }
  });

  it('shows an empty state instead of a blank page when there are no apps', () => {
    render(<WalkthroughLayout apps={[]} topics={[]} noteHref={(n) => n} />);

    expect(screen.getByRole('heading', { level: 1, name: 'No apps to show' })).toBeInTheDocument();
  });

  it('skip link moves focus to the overview without changing the selected app', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/app/lab-hub';
    render(<App />);

    await user.click(screen.getByRole('link', { name: 'Skip to content' }));

    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('#/app/lab-hub');
  });

  it('shows an explicit empty state for an app with no topics', async () => {
    window.location.hash = '#/app/js-fundamentals';
    render(<App />);

    expect(screen.getByText(/No tracker topics live in this app/)).toBeInTheDocument();
  });
});

describe('Open app action', () => {
  it('is the first focusable element in the middle column and points at the live URL', async () => {
    const user = userEvent.setup();
    render(<App />);
    const main = screen.getByRole('main');
    const open = within(main).getAllByRole('link')[0]!;

    expect(open).toHaveTextContent('Open React app');
    expect(open).toHaveAttribute('href', '/lab/react-app/');

    // The nav comes first in the DOM; after the last nav link the next tab stop is Open app.
    const navLinks = within(screen.getByRole('navigation', { name: 'Apps' })).getAllByRole('link');
    navLinks[navLinks.length - 1]!.focus();
    await user.tab();
    expect(open).toHaveFocus();
  });

  it('opens external apps in a new tab safely', () => {
    window.location.hash = '#/app/rohan-fullstack-lab';
    render(<App />);

    const open = within(screen.getByRole('main')).getAllByRole('link')[0]!;
    expect(open).toHaveAttribute('href', 'https://rohangautam.dev/');
    expect(open).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows a disabled state with the reason when the app has no live URL', () => {
    const planned: WalkApp = {
      id: 'planned',
      title: 'Planned app',
      kind: 'lab',
      summary: 'Not built yet.',
      facts: [],
      links: [],
      noUrlReason: 'Not deployed yet.',
    };
    render(<WalkthroughLayout apps={[planned]} topics={[]} noteHref={(n) => n} />);

    const button = screen.getByRole('button', { name: 'Open Planned app' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleDescription('Not deployed yet.');
    expect(screen.queryByRole('link', { name: /open planned app/i })).not.toBeInTheDocument();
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

describe('data drift', () => {
  const rows = [...tracker.matchAll(/^\| (?!-)(?!Topic |#)/gm)].length;

  it('parses every row of the TRACKER tables', () => {
    expect(topics).toHaveLength(rows);
    expect(parseTracker(tracker)).toEqual(topics);
    expect(topics.filter((t) => t.module)).toHaveLength(8);
  });

  it('maps each topic to a known app and reads status and notes', () => {
    const ids = new Set(apps.map((a) => a.id));
    for (const t of topics) expect(ids).toContain(t.appId);
    const note = topics.find((t) => t.title.startsWith('Riskstorming'));
    expect(note).toMatchObject({ status: 'in progress', note: 'topics/riskstorming.md' });
    expect(topics.find((t) => t.module === 1)).toMatchObject({
      appId: 'rohan-fullstack-lab',
      status: 'todo',
    });
  });

  it('keeps the react-app entry in step with its package.json lab manifest', () => {
    const pkg = JSON.parse(packageJson) as {
      lab: { title: string };
    };
    expect(apps.find((a) => a.id === 'react-app')?.title).toBe(pkg.lab.title);
  });
});

describe('App axe audit', () => {
  it('has no axe violations (WCAG 2 A/AA rules; color contrast is covered by Lighthouse in pnpm vitals)', async () => {
    const { container } = render(<App />);

    const results = await axe(container, { rules: { 'color-contrast': { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it('also passes for an app with topics and for a reference entry', async () => {
    for (const hash of [
      '#/app/rohan-fullstack-lab',
      '#/app/frontend-architecture-lab',
      '#/app/data-structure-and-algorithm',
    ]) {
      window.location.hash = hash;
      const { container, unmount } = render(<App />);
      const results = await axe(container, { rules: { 'color-contrast': { enabled: false } } });
      expect(results.violations).toEqual([]);
      unmount();
    }
  });
});
