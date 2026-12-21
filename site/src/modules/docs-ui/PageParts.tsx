import type { ReactNode } from 'react';
import type { NavItem } from '@/modules/content';
import { SmartLink } from './SmartLink.tsx';

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8 border-b pb-6">
      <p className="mb-2 text-sm font-medium text-muted-foreground">{eyebrow}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
      {subtitle ? (
        <p className="mt-2 text-lg text-muted-foreground text-pretty">{subtitle}</p>
      ) : null}
      {children ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">{children}</div>
      ) : null}
    </header>
  );
}

/** Source link plus previous / next in sidebar order. */
export function PageFooter({
  source,
  prev,
  next,
}: {
  source: string;
  prev?: NavItem;
  next?: NavItem;
}) {
  return (
    <footer className="mt-12 border-t pt-6 text-sm">
      <a
        href={source}
        rel="noreferrer"
        className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        View the source on GitHub
      </a>
      {prev || next ? (
        <nav aria-label="Previous and next" className="mt-6 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <SmartLink href={prev.href} className="rounded-lg border p-3 hover:bg-accent">
              <span className="block text-xs text-muted-foreground">Previous</span>
              <span className="font-medium">{prev.label}</span>
            </SmartLink>
          ) : (
            <span />
          )}
          {next ? (
            <SmartLink
              href={next.href}
              className="rounded-lg border p-3 text-right hover:bg-accent"
            >
              <span className="block text-xs text-muted-foreground">Next</span>
              <span className="font-medium">{next.label}</span>
            </SmartLink>
          ) : null}
        </nav>
      ) : null}
    </footer>
  );
}
