import { useEffect, useId, useRef } from 'react';
import { ArrowUpRight, BookOpen, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { TopicStatus, WalkApp, WalkTopic } from '@/lib/walkthrough';
import { appHash, useHashApp } from './use-hash-app';

const statusVariant: Record<TopicStatus, 'secondary' | 'outline' | 'success'> = {
  todo: 'outline',
  'in progress': 'secondary',
  done: 'success',
};

const isExternal = (url: string) => /^https?:\/\//.test(url);

interface Props {
  apps: ReadonlyArray<WalkApp>;
  topics: ReadonlyArray<WalkTopic>;
  /** Base URL for topic notes, e.g. a GitHub blob URL ending in `/docs`. */
  noteHref: (note: string) => string;
}

/**
 * The same three regions for every app: titles on the left (nav), the selected app's overview in
 * the middle with the "Open app" action first, and that app's topics on the right.
 * DOM order is the reading order at every width:
 * - phone (< md): one column; the nav is a single row that scrolls sideways.
 * - tablet (md): nav column on the left, overview then topics on the right.
 * - desktop (lg): three columns.
 */
export function WalkthroughLayout({ apps, topics, noteHref }: Props) {
  const reasonId = useId();
  const mainRef = useRef<HTMLElement>(null);
  const currentRef = useRef<HTMLAnchorElement>(null);
  const selectedId = useHashApp(apps.map((a) => a.id));
  const app = apps.find((a) => a.id === selectedId);

  // On phones the nav is one sideways-scrolling row; keep the current app visible in it.
  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  if (!app) {
    return (
      <main className="mx-auto max-w-prose px-4 py-16">
        <h1 className="text-2xl font-semibold tracking-tight">No apps to show</h1>
        <p className="text-muted-foreground mt-3">
          The walkthrough list is empty. Add an entry to src/lib/walkthrough-data.ts.
        </p>
      </main>
    );
  }
  const appTopics = topics.filter((t) => t.appId === app.id);

  return (
    <>
      <a
        href="#content"
        // The hash is the router, so move focus without changing it.
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="focus:bg-background focus-visible:ring-ring/50 sr-only text-sm focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border focus:px-3 focus:py-2 focus:shadow-md focus:outline-none focus-visible:ring-[3px]"
      >
        Skip to content
      </a>
      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-8 md:py-8 lg:grid-cols-[15rem_minmax(0,1fr)_20rem] lg:py-10">
        <header className="min-w-0 md:sticky md:top-8 md:row-span-2 md:self-start lg:top-10 lg:row-span-1">
          <p className="text-sm font-semibold tracking-tight">Frontend Architecture Lab</p>
          <p className="text-muted-foreground mb-3 text-xs">Techie walkthrough</p>
          <nav aria-label="Apps" className="-mx-4 md:mx-0">
            <ul className="flex snap-x gap-1 overflow-x-auto px-4 pb-1 whitespace-nowrap md:flex-col md:overflow-visible md:px-0 md:pb-0 md:whitespace-normal">
              {apps.map((a) => (
                <li key={a.id} className="shrink-0 snap-start">
                  <a
                    href={appHash(a.id)}
                    ref={a.id === app.id ? currentRef : undefined}
                    aria-current={a.id === app.id ? 'page' : undefined}
                    className={cn(
                      'focus-visible:ring-ring/50 block rounded-md px-3 py-2 text-sm outline-none focus-visible:ring-[3px]',
                      a.id === app.id
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    {a.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        <main ref={mainRef} id="content" tabIndex={-1} className="min-w-0 outline-none">
          <div className="flex flex-wrap items-center gap-3">
            {app.url ? (
              <Button asChild size="lg">
                <a
                  href={app.url}
                  {...(isExternal(app.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  Open {app.title}
                  {isExternal(app.url) ? (
                    <ExternalLink aria-hidden />
                  ) : (
                    <ArrowUpRight aria-hidden />
                  )}
                </a>
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  aria-disabled="true"
                  aria-describedby={reasonId}
                  className="opacity-50"
                >
                  Open {app.title}
                </Button>
                <span id={reasonId} className="text-muted-foreground text-sm">
                  {app.noUrlReason ?? 'No live URL.'}
                </span>
              </>
            )}
            <Badge variant="outline">{app.kind}</Badge>
          </div>
          <Separator className="my-6" />
          <h1 className="text-3xl font-semibold tracking-tight">{app.title}</h1>
          <p className="text-muted-foreground mt-3 max-w-prose leading-relaxed">{app.summary}</p>
          <dl className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[7rem_1fr]">
            {app.facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {app.links.length > 0 && (
            <>
              <h2 className="mt-8 mb-2 text-sm font-semibold">Read more</h2>
              <ul className="flex flex-wrap gap-2">
                {app.links.map((l) => (
                  <li key={l.href}>
                    <Button asChild variant="outline" size="sm">
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        <BookOpen aria-hidden />
                        {l.label}
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </main>

        <aside
          aria-label={`Topics for ${app.title}`}
          className="min-w-0 md:col-start-2 lg:col-start-3 lg:row-start-1"
        >
          <h2 className="text-sm font-semibold">Topics ({appTopics.length})</h2>
          {appTopics.length === 0 ? (
            <p className="text-muted-foreground mt-3 text-sm">
              No tracker topics live in this app.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {appTopics.map((t) => (
                <li key={t.id} className="bg-card rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">
                      {t.module ? (
                        <span className="text-muted-foreground">{t.module}. </span>
                      ) : null}
                      {t.note ? (
                        <a
                          href={noteHref(t.note)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline-offset-4 hover:underline"
                        >
                          {t.title}
                        </a>
                      ) : (
                        t.title
                      )}
                    </p>
                    <Badge variant={statusVariant[t.status]}>{t.status}</Badge>
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">{t.livesIn}</p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </>
  );
}
