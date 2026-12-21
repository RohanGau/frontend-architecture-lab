import type { Viewport } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ORIGIN, rootMetadata, SITE } from '@/modules/seo';
import './globals.css';

export const metadata = rootMetadata;
export const viewport: Viewport = { themeColor: SITE.themeColor };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={SITE.language}>
      <body className="min-h-dvh antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:shadow"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="truncate font-semibold tracking-tight">
              {SITE.name}
            </Link>
            <nav
              aria-label="Site"
              className="flex items-center gap-4 text-sm text-muted-foreground"
            >
              <a href={ORIGIN} className="hidden hover:text-foreground sm:inline">
                rohangautam.dev
              </a>
              <a
                href="https://github.com/RohanGau/frontend-architecture-lab"
                rel="noreferrer"
                className="hover:text-foreground"
              >
                GitHub
              </a>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
