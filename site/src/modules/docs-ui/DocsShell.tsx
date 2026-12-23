import type { ReactNode } from 'react';
import type { NavGroup, TocHeading } from '@/modules/content';
import { SideNav } from './SideNav.tsx';
import { Toc } from './Toc.tsx';

/** Three columns: topic tree, content, on-this-page. DOM order: nav, toc, main (CSS grid areas). */
export function DocsShell({
  groups,
  activeHref,
  headings,
  children,
}: {
  groups: NavGroup[];
  activeHref: string;
  headings: TocHeading[];
  children: ReactNode;
}) {
  return (
    <div className="docs-grid mx-auto w-full max-w-[90rem] px-4 sm:px-6">
      <SideNav groups={groups} activeHref={activeHref} />
      <Toc headings={headings} />
      <main id="content" tabIndex={-1} className="docs-main min-w-0 py-8 outline-none">
        {children}
      </main>
    </div>
  );
}
