import Link from 'next/link';
import { getHome, navGroups, STATUSES } from '@/modules/content';
import { DocsShell, StatusBadge } from '@/modules/docs-ui';
import { homeJsonLd, pageMetadata, safeJson, SITE } from '@/modules/seo';

export const metadata = pageMetadata({ route: '/', description: SITE.description });

const HEADINGS = [
  { id: 'progress', text: 'Progress', depth: 2 as const },
  { id: 'in-progress', text: 'In progress', depth: 2 as const },
  { id: 'labs', text: 'Labs', depth: 2 as const },
  { id: 'decisions', text: 'Latest decisions', depth: 2 as const },
];

export default function HomePage() {
  const home = getHome();
  return (
    <DocsShell groups={navGroups()} activeHref="/" headings={HEADINGS}>
      <script type="application/ld+json">{safeJson(homeJsonLd())}</script>
      <header className="mb-8 border-b pb-6">
        <p className="mb-2 text-sm font-medium text-muted-foreground">rohangautam.dev/lab</p>
        <h1 className="text-3xl font-semibold tracking-tight">{SITE.name}</h1>
        <p className="mt-3 max-w-prose text-lg text-muted-foreground text-pretty">
          Learning frontend architecture by building and measuring: {home.total} topics, each with
          its curriculum, my notes, the decisions it led to and the labs that prove it.
        </p>
      </header>

      <section aria-labelledby="progress" className="mb-10">
        <h2 id="progress" className="mb-3 text-xl font-semibold">
          Progress
        </h2>
        <dl className="grid grid-cols-3 gap-3">
          {STATUSES.map((s) => (
            <div key={s} className="rounded-lg border p-4">
              <dt className="text-sm text-muted-foreground capitalize">{s}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{home.counts[s]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="in-progress" className="mb-10">
        <h2 id="in-progress" className="mb-3 text-xl font-semibold">
          In progress
        </h2>
        {home.inProgress.length === 0 ? (
          <p className="text-muted-foreground">Nothing started yet.</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {home.inProgress.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className="flex items-center gap-3 p-3 hover:bg-accent">
                  <span className="flex-1 font-medium">{t.label}</span>
                  {t.status ? <StatusBadge status={t.status} /> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="labs" className="mb-10">
        <h2 id="labs" className="mb-3 text-xl font-semibold">
          Labs
        </h2>
        <p className="mb-3 text-muted-foreground">
          Each lab is its own app under <code>apps/</code>, deployed on its own at
          <code> /lab/&lt;app&gt;/</code>.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {home.labs.map((lab) => (
            <li key={lab.slug} className="rounded-lg border p-4">
              {lab.live ? (
                <a href={lab.href} className="font-medium underline underline-offset-4">
                  {lab.title}
                </a>
              ) : (
                <span className="font-medium">{lab.title} (offline)</span>
              )}
              <p className="mt-1 font-mono text-xs text-muted-foreground">{lab.href}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="decisions">
        <h2 id="decisions" className="mb-3 text-xl font-semibold">
          Latest decisions
        </h2>
        <ul className="divide-y rounded-lg border">
          {home.decisions.map((d) => (
            <li key={d.href}>
              <Link href={d.href} className="flex gap-3 p-3 hover:bg-accent">
                <span className="font-mono text-sm text-muted-foreground">{d.prefix}</span>
                <span>{d.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </DocsShell>
  );
}
