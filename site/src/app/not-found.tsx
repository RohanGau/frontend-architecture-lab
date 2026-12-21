import type { Metadata } from 'next';
import Link from 'next/link';
import { navGroups } from '@/modules/content';
import { DocsShell } from '@/modules/docs-ui';

export const metadata: Metadata = {
  title: 'Not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <DocsShell groups={navGroups()} activeHref="" headings={[]}>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">
        Nothing lives at this address. Pick a topic from the menu or go to the{' '}
        <Link href="/" className="underline underline-offset-4">
          overview
        </Link>
        .
      </p>
    </DocsShell>
  );
}
