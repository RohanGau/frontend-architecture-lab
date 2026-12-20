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
 * Below `lg` the regions stack in the same order, so the DOM order is also the reading order.
 */
export function WalkthroughLayout({ apps, topics, noteHref }: Props) {
  const selectedId = useHashApp(apps.map((a) => a.id));
  const app = apps.find((a) => a.id === selectedId);
  if (!app) return null;
  const appTopics = topics.filter((t) => t.appId === app.id);

  return (
    <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 lg:grid-cols-[15rem_minmax(0,1fr)_20rem] lg:gap-8 lg:py-10">
      <header className="lg:sticky lg:top-10 lg:self-start">
        <p className="text-sm font-semibold tracking-tight">Frontend Architecture Lab</p>
        <p className="text-muted-foreground mb-3 text-xs">Techie walkthrough</p>
        <nav aria-label="Apps">
          <ul className="flex flex-wrap gap-1 lg:flex-col">
            {apps.map((a) => (
              <li key={a.id}>
                <a
                  href={appHash(a.id)}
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

      <main className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          {app.url ? (
            <Button asChild size="lg">
              <a
                href={app.url}
                {...(isExternal(app.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                Open {app.title}
                {isExternal(app.url) ? <ExternalLink aria-hidden /> : <ArrowUpRight aria-hidden />}
              </a>
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                aria-disabled="true"
                aria-describedby="open-reason"
                className="opacity-50"
              >
                Open {app.title}
              </Button>
              <span id="open-reason" className="text-muted-foreground text-sm">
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

      <aside aria-label={`Topics for ${app.title}`}>
        <h2 className="text-sm font-semibold">Topics ({appTopics.length})</h2>
        {appTopics.length === 0 ? (
          <p className="text-muted-foreground mt-3 text-sm">No tracker topics live in this app.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {appTopics.map((t) => (
              <li key={t.id} className="bg-card rounded-lg border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">
                    {t.module ? <span className="text-muted-foreground">{t.module}. </span> : null}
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
  );
}
