import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const DOT: Record<string, string> = {
  todo: 'bg-muted-foreground/40',
  'in progress': 'bg-amber-500',
  done: 'bg-success',
};

/** Coloured dot for the sidebar; the status is also given as text for screen readers. */
export function StatusDot({ status }: { status: string }) {
  return (
    <span className="flex items-center" title={status}>
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', DOT[status] ?? DOT.todo)} />
      <span className="sr-only">({status})</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === 'done' || status === 'accepted'
      ? 'success'
      : status === 'in progress' || status === 'proposed'
        ? 'default'
        : 'secondary';
  return <Badge variant={variant}>{status}</Badge>;
}
