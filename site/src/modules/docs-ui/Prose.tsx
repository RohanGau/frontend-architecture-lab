import type { Root } from 'hast';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import type { ComponentProps } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { cn } from '@/lib/utils';
import { SmartLink } from './SmartLink.tsx';

/** Wide tables scroll inside their own focusable region instead of the page. */
function Table(props: ComponentProps<'table'>) {
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be focusable
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  );
}

/** Renders build-time hast as React elements: no innerHTML, links go through SmartLink. */
export function Prose({ tree, className }: { tree: Root; className?: string }) {
  return (
    <div className={cn('prose prose-neutral max-w-none', className)}>
      {toJsxRuntime(tree, { Fragment, jsx, jsxs, components: { a: SmartLink, table: Table } })}
    </div>
  );
}

/** Inline content (a TRACKER cell): the paragraph wrapper is dropped. */
export function InlineProse({ tree }: { tree: Root }) {
  const first = tree.children[0];
  const inner: Root =
    first?.type === 'element' && first.tagName === 'p'
      ? { type: 'root', children: first.children }
      : tree;
  return <>{toJsxRuntime(inner, { Fragment, jsx, jsxs, components: { a: SmartLink } })}</>;
}
