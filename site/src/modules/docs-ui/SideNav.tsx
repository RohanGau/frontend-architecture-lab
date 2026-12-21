import type { NavGroup } from '@/modules/content';
import { cn } from '@/lib/utils';
import { SmartLink } from './SmartLink.tsx';
import { StatusDot } from './Status.tsx';

/**
 * The full topic tree. One copy in the DOM: on phones it sits behind a "Menu" disclosure, from
 * `lg` up CSS keeps the disclosure open and hides its toggle (globals.css, `.docs-nav`).
 */
export function SideNav({ groups, activeHref }: { groups: NavGroup[]; activeHref: string }) {
  return (
    <nav aria-label="Topics" className="docs-nav">
      <details className="docs-disclosure">
        <summary className="docs-summary">Menu</summary>
        <div className="docs-nav-scroll">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`nav-${group.id}`} className="mb-5">
              <h2
                id={`nav-${group.id}`}
                className="mb-1.5 px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
              >
                {group.title}
              </h2>
              <ul className="space-y-px">
                {group.items.map((item) => {
                  const active = item.href === activeHref;
                  const body = (
                    <>
                      {item.prefix ? (
                        <span className="w-8 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                          {item.prefix}
                        </span>
                      ) : null}
                      <span className="min-w-0 flex-1">{item.label}</span>
                      {item.status ? <StatusDot status={item.status} /> : null}
                      {item.live === false ? (
                        <span className="text-xs text-muted-foreground">offline</span>
                      ) : null}
                    </>
                  );
                  const cls = cn(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm leading-snug',
                    active
                      ? 'bg-accent font-medium text-accent-foreground'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  );
                  return (
                    <li key={item.href}>
                      {item.live === false ? (
                        <span className={cn(cls, 'cursor-not-allowed opacity-70')}>{body}</span>
                      ) : (
                        <SmartLink
                          href={item.href}
                          className={cls}
                          aria-current={active ? 'page' : undefined}
                        >
                          {body}
                        </SmartLink>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </nav>
  );
}
