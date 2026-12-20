import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { App } from './App';

describe('App', () => {
  it('increments the counter when the button is clicked', async () => {
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: /count is 0/i }));

    expect(screen.getByRole('button', { name: /count is 1/i })).toBeInTheDocument();
  });
});

describe('App accessibility basics', () => {
  it('has one h1 inside a main landmark and a typed, named button', () => {
    render(<App />);

    const main = screen.getByRole('main');
    expect(within(main).getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('button', { name: /count is 0/i })).toHaveAttribute('type', 'button');
  });

  it('is operable from the keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /count is 1/i })).toBeInTheDocument();
  });
});

describe('App axe audit', () => {
  it('has no axe violations (WCAG 2 A/AA rules; color contrast is covered by Lighthouse in pnpm vitals)', async () => {
    const { container } = render(<App />);

    const results = await axe(container, { rules: { 'color-contrast': { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
