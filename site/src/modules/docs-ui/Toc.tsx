import type { TocHeading } from '@/modules/content';
import { TocLinks } from './TocLinks.tsx';

/** "On this page": a disclosure above the content below `xl`, a sticky right column from `xl`. */
export function Toc({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return <div className="docs-toc" />;
  return (
    <nav aria-label="On this page" className="docs-toc">
      <details className="docs-disclosure">
        <summary className="docs-summary">On this page</summary>
        <div className="docs-toc-scroll">
          <p className="mb-2 hidden text-xs font-semibold tracking-wide text-muted-foreground uppercase xl:block">
            On this page
          </p>
          <TocLinks headings={headings} />
        </div>
      </details>
    </nav>
  );
}
