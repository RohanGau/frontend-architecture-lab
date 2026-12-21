import Link from 'next/link';
import type { ComponentProps } from 'react';

/** Site routes (`/docs/...`, `/`) navigate client-side; labs, GitHub and anchors are plain links. */
export function SmartLink({ href = '', children, ...props }: ComponentProps<'a'>) {
  const internal = href.startsWith('/') && !href.startsWith('/lab/') && !href.startsWith('//');
  if (internal) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...props} {...(external ? { rel: 'noreferrer' } : {})}>
      {children}
    </a>
  );
}
