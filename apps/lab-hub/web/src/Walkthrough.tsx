import { useEffect, useId, useRef } from 'react';
import { ArrowUpRight, BookOpen, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  actionFor,
  type WalkData,
  type WalkEntry,
  type WalkTopic,
} from '../../src/modules/walkthrough/index.ts';
import type { HubState } from './hub-state';
import { appHash, useHashApp } from './use-hash-app';

const statusVariant: Record<WalkTopic['status'], 'secondary' | 'outline' | 'success'> = {
  todo: 'outline',
  'in progress': 'secondary',
  done: 'success',
};

const GH = 'https://github.com/RohanGau';

interface Props {
  data: WalkData;
  state: HubState;
}

/**
 * The same three regions for every practice app (docs/adr/0010): app titles on the left (nav), the
 * selected app's overview in the middle with "Open app" first, and the topics it practises on the
 * right. DOM order is the reading order at every width:
 * - phone (< md): one column; the nav is a single row that scrolls sideways.
 * - tablet (md): nav column on the left, overview then topics on the right.
 * - desktop (lg): three columns.
 */
export function Walkthrough({ data, state }: Props) {
  const reasonId = useId();
  const mainRef = useRef<HTMLElement>(null);
  const currentRef = useRef<HTMLAnchorElement>(null);
  const published = new Set(state.published);
  const selectedId = useHashApp(data.entries.map((e) => e.id));
  const entry = data.entries.find((e) => e.id === selectedId);

  // On phones the nav is one sideways-scrolling row; keep the current app visible in it.
  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  if (!entry) {
    return (
      <main className="mx-auto max-w-prose px-4 py-16">
        <h1 className="text-2xl font-semibold tracking-tight">No apps to show</h1>
        <p className="text-muted-foreground mt-3">
          The walkthrough has no entries. Add an app with a "lab" manifest and rebuild the hub.
        </p>
      </main>
    );
  }

  const action = actionFor(entry, published);
  const groups: { label: string; items: WalkEntry[] }[] = [
    { label: 'Practice apps', items: data.entries.filter((e) => e.kind === 'app') },
    { label: 'Planned apps', items: data.entries.filter((e) => e.kind === 'planned') },
    { label: 'Other topics', items: data.entries.filter((e) => e.kind === 'link') },
  ].filter((g) => g.items.length > 0);

  const navItem = (e: WalkEntry) => {
    const current = e.id === entry.id;
    const note =
      e.kind === 'planned' ? 'planned' : e.kind === 'app' && !published.has(e.id) ? 'offline' : '';
    return (
      <li key={e.id} className="shrink-0 snap-start">
        <a
          href={appHash(e.id)}
          ref={current ? currentRef : undefined}
          aria-current={current ? 'page' : undefined}
          className={cn(
            'focus-visible:ring-ring/50 flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm outline-none focus-visible:ring-[3px]',
            current
              ? 'bg-primary text-primary-foreground font-medium'
              : 'hover:bg-accent hover:text-accent-foreground'
          )}
        >
          <span>{e.title}</span>
          {note && (
            <span className={cn('text-xs', current ? 'opacity-80' : 'text-muted-foreground')}>
              {note}
            </span>
          )}
        </a>
      </li>
    );
  };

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
      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-x-8 md:py-8 lg:grid-cols-[16rem_minmax(0,1fr)_21rem] lg:py-10">
        <header className="min-w-0 md:sticky md:top-8 md:row-span-2 md:self-start lg:top-10 lg:row-span-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold tracking-tight">Frontend Architecture Lab</p>
            {state.env === 'stage' && <Badge variant="outline">stage</Badge>}
          </div>
          <p className="text-muted-foreground mb-3 text-xs">Techie walkthrough</p>
          <nav aria-label="Practice apps" className="-mx-4 md:mx-0">
            <div className="flex snap-x gap-4 overflow-x-auto px-4 pb-1 md:flex-col md:gap-5 md:overflow-visible md:px-0 md:pb-0">
              {groups.map((g) => (
                <div key={g.label} className="shrink-0 md:shrink">
                  <p
                    aria-hidden="true"
                    className="text-muted-foreground mb-1 hidden px-3 text-xs font-medium tracking-wide uppercase md:block"
                  >
                    {g.label}
                  </p>
                  <ul
                    aria-label={g.label}
                    className="flex gap-1 whitespace-nowrap md:flex-col md:whitespace-normal"
                  >
                    {g.items.map(navItem)}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </header>

        <main ref={mainRef} id="content" tabIndex={-1} className="min-w-0 outline-none">
          <div className="flex flex-wrap items-center gap-3">
            {action.type === 'open' ? (
              <Button asChild size="lg">
                <a
                  href={action.href}
                  {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {action.label}
                  {action.external ? <ExternalLink aria-hidden /> : <ArrowUpRight aria-hidden />}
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
                  {action.label}
                </Button>
                <span id={reasonId} className="text-muted-foreground max-w-prose text-sm">
                  {action.reason}
                </span>
              </>
            )}
            <Badge variant={entry.kind === 'planned' ? 'secondary' : 'outline'}>
              {entry.kind === 'app'
                ? 'practice app'
                : entry.kind === 'planned'
                  ? 'planned'
                  : 'topics only'}
            </Badge>
          </div>
          <Separator className="my-6" />
          <h1 className="text-3xl font-semibold tracking-tight">{entry.title}</h1>
          {entry.overview.length === 0 ? (
            <p className="text-muted-foreground mt-3 max-w-prose leading-relaxed">
              This app has no README overview yet.
            </p>
          ) : (
            entry.overview.map((p) => (
              <p key={p} className="text-muted-foreground mt-3 max-w-prose leading-relaxed">
                {p}
              </p>
            ))
          )}
          <dl className="mt-6 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[7rem_1fr]">
            {entry.folder && (
              <>
                <dt className="text-muted-foreground">Folder</dt>
                <dd>
                  <code className="font-mono text-xs">{entry.folder}</code>
                </dd>
              </>
            )}
            {entry.kind === 'app' && (
              <>
                <dt className="text-muted-foreground">URL</dt>
                <dd>
                  <code className="font-mono text-xs">/lab/{entry.id}/</code>
                </dd>
              </>
            )}
            {entry.focus && (
              <>
                <dt className="text-muted-foreground">Practises</dt>
                <dd>{entry.focus}</dd>
              </>
            )}
          </dl>
          {entry.source && (
            <>
              <h2 className="mt-8 mb-2 text-sm font-semibold">Read more</h2>
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Button asChild variant="outline" size="sm">
                    <a href={entry.source} target="_blank" rel="noopener noreferrer">
                      <BookOpen aria-hidden />
                      Source and README
                    </a>
                  </Button>
                </li>
              </ul>
            </>
          )}
        </main>

        <aside
          aria-label={`Topics for ${entry.title}`}
          className="min-w-0 md:col-start-2 lg:col-start-3 lg:row-start-1"
        >
          <h2 className="text-sm font-semibold">
            Topics ({entry.topics.length + (entry.focus ? 1 : 0)})
          </h2>
          <ul className="mt-3 space-y-2">
            {entry.focus && (
              <li>
                <Card className="gap-1 py-3">
                  <CardContent className="px-3">
                    <p className="text-sm font-medium">{entry.focus}</p>
                    <p className="text-muted-foreground mt-1 text-xs">What this app practises</p>
                  </CardContent>
                </Card>
              </li>
            )}
            {entry.topics.map((t) => (
              <li key={t.id}>
                <Card className="gap-1 py-3">
                  <CardContent className="px-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">
                        {t.module ? (
                          <span className="text-muted-foreground">{t.module}. </span>
                        ) : null}
                        {t.note ? (
                          <a
                            href={`${data.about.source}/blob/main/docs/${t.note}`}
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
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          {entry.topics.length === 0 && !entry.focus && (
            <p className="text-muted-foreground mt-3 text-sm">
              No tracker topics live in this app yet.
            </p>
          )}
        </aside>
      </div>

      <footer className="mx-auto max-w-7xl px-4 pb-10">
        <Separator className="mb-6" />
        <section aria-labelledby="about-hub" className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 id="about-hub" className="text-sm font-semibold">
              About this hub
            </h2>
            {data.about.overview.map((p) => (
              <p key={p} className="text-muted-foreground mt-2 max-w-prose text-sm leading-relaxed">
                {p}
              </p>
            ))}
            <p className="mt-3 text-sm">
              <a
                href={data.about.source}
                className="underline underline-offset-4"
                target="_blank"
                rel="noopener noreferrer"
              >
                Repository
              </a>
              {' · '}
              <a href="/" className="underline underline-offset-4">
                rohangautam.dev
              </a>
              {' · '}
              <a href="/dsa/" className="underline underline-offset-4">
                DSA
              </a>
              {' · '}
              <a href="/js/" className="underline underline-offset-4">
                JS
              </a>
              {' · '}
              <a
                href={`${GH}/rohan-fullstack-lab`}
                className="underline underline-offset-4"
                target="_blank"
                rel="noopener noreferrer"
              >
                Production repo
              </a>
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Decisions</h3>
            <ol className="mt-2 space-y-1 text-sm">
              {data.about.decisions.map((d) => (
                <li key={d.id} className="flex gap-2">
                  <span className="text-muted-foreground font-mono text-xs leading-5">{d.id}</span>
                  <a
                    href={`${data.about.source}/blob/main/${d.path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 hover:underline"
                  >
                    {d.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </footer>
    </>
  );
}
