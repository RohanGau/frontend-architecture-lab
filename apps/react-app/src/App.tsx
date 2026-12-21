import { useRef } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const REPO = 'https://github.com/RohanGau/frontend-architecture-lab/blob/main';

// What this app practises. Kept in step with the README and the `lab` manifest in package.json.
const practised: ReadonlyArray<{ title: string; text: string; adr?: string }> = [
  {
    title: 'The /lab/<app>/ mount',
    text: 'Vite base, wrangler assets.base_path, two exact zone routes and _headers paths all agree on /lab/react-app/.',
    adr: '0004-labs-mount-under-lab-path.md',
  },
  {
    title: 'A Worker with static assets',
    text: 'One Cloudflare Worker serves the built single-page app; no Pages project, no edge-router change.',
  },
  {
    title: 'A strict CSP with no inline code',
    text: "script-src and style-src are 'self' only, so the app ships no inline script or style.",
  },
  {
    title: 'shadcn/ui on Tailwind 4',
    text: 'Components are copied in and pinned byte-identical across the repos by pnpm consistency.',
  },
  {
    title: 'Web Vitals budgets',
    text: 'Lighthouse CI gates LCP, CLS, TBT, performance and accessibility on every build.',
    adr: '0007-web-vitals-budgets-gate-every-lab.md',
  },
];

export function App() {
  const mainRef = useRef<HTMLElement>(null);
  return (
    <>
      <a
        href="#content"
        // Move focus without a hash change, so the URL stays the page's own.
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="focus:bg-background focus-visible:ring-ring/50 sr-only text-sm focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:border focus:px-3 focus:py-2 focus:shadow-md focus:outline-none focus-visible:ring-[3px]"
      >
        Skip to content
      </a>
      <main
        ref={mainRef}
        id="content"
        tabIndex={-1}
        className="mx-auto max-w-3xl px-4 py-10 outline-none md:py-16"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <a href="/lab/">
              <ArrowLeft aria-hidden />
              Back to the lab
            </a>
          </Button>
          <Badge variant="outline">practice app</Badge>
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          Baseline Vite + React 19 Worker
        </h1>
        <p className="text-muted-foreground mt-3 max-w-prose leading-relaxed">
          The smallest app that proves the lab setup end to end: a React 19 single-page app built
          with Vite and served by a Cloudflare Worker at <code>/lab/react-app/</code>. Every later
          lab copies its mount, headers and gates.
        </p>

        <h2 className="mt-10 mb-3 text-lg font-semibold">What it practises</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {practised.map((item) => (
            <li key={item.title}>
              <Card className="h-full gap-2">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.text}</CardDescription>
                </CardHeader>
                {item.adr && (
                  <CardContent>
                    <a
                      href={`${REPO}/docs/adr/${item.adr}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm underline underline-offset-4"
                    >
                      ADR {item.adr.slice(0, 4)}
                    </a>
                  </CardContent>
                )}
              </Card>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild>
            <a href="/lab/">
              All labs and their topics
              <ArrowUpRight aria-hidden />
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={`${REPO}/apps/react-app`} target="_blank" rel="noopener noreferrer">
              Source and README
            </a>
          </Button>
        </div>
      </main>
    </>
  );
}
