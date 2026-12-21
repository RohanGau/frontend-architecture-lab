import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import packageJson from '../package.json?raw';
import { App } from './App';
import { ErrorBoundary } from '@/components/app/ErrorBoundary';

describe('App', () => {
  it('has one main, a single h1 naming the topic, and a way back to the lab hub', () => {
    render(<App />);

    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      within(screen.getByRole('main')).getByRole('heading', {
        level: 1,
        name: 'Baseline Vite + React 19 Worker',
      })
    ).toBeInTheDocument();
    for (const link of screen.getAllByRole('link', { name: /back to the lab|all labs/i })) {
      expect(link).toHaveAttribute('href', '/lab/');
    }
  });

  it('lists what the app practises, each with a heading', () => {
    render(<App />);

    expect(screen.getByText('The /lab/<app>/ mount')).toBeInTheDocument();
    expect(screen.getByText('Web Vitals budgets')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ADR 0004' })).toHaveAttribute(
      'href',
      expect.stringContaining('0004-labs-mount-under-lab-path.md')
    );
  });

  it('skip link moves focus to the content without touching the URL', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('link', { name: 'Skip to content' }));

    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('');
  });

  it('keeps the lab manifest accurate: title and topic match the page', () => {
    const { lab } = JSON.parse(packageJson) as { lab: { title: string; topic: string } };
    render(<App />);

    expect(lab.title).toBe('React app');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(lab.topic);
  });

  it('has no axe violations (WCAG 2 A/AA rules; color contrast is covered by Lighthouse in pnpm vitals)', async () => {
    const { container } = render(<App />);

    const results = await axe(container, { rules: { 'color-contrast': { enabled: false } } });

    expect(results.violations).toEqual([]);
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
