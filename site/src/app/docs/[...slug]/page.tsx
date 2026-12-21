import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { allPages, getPage, navGroups } from '@/modules/content';
import {
  DocsShell,
  InlineProse,
  PageFooter,
  PageHeader,
  Prose,
  StatusBadge,
} from '@/modules/docs-ui';
import { pageMetadata } from '@/modules/seo';

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allPages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPage((await params).slug);
  if (!page) return {};
  return pageMetadata({ route: page.href, title: page.title, description: page.description });
}

export default async function DocPage({ params }: Props) {
  const page = getPage((await params).slug);
  if (!page) notFound();
  return (
    <DocsShell groups={navGroups()} activeHref={page.href} headings={page.doc.headings}>
      <article>
        <PageHeader
          eyebrow={page.eyebrow}
          title={page.title}
          {...(page.subtitle ? { subtitle: page.subtitle } : {})}
        >
          {page.status ? <StatusBadge status={page.status} /> : null}
          {page.livesIn ? (
            <span className="text-muted-foreground">
              Lives in: <InlineProse tree={page.livesIn} />
            </span>
          ) : null}
        </PageHeader>
        <Prose tree={page.doc.hast} />
      </article>
      <PageFooter
        source={page.source}
        {...(page.prev ? { prev: page.prev } : {})}
        {...(page.next ? { next: page.next } : {})}
      />
    </DocsShell>
  );
}
