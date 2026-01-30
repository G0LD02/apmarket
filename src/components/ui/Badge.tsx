import * as React from 'react';

type Variant = 'default' | 'muted' | 'success' | 'warning';

const styles: Record<Variant, string> = {
  default:
    'bg-[var(--color-primary)]/12 text-[var(--color-primary)] border border-[var(--color-primary)]/20',
  muted:
    'bg-[var(--color-border)]/40 text-[var(--color-text-muted)] border border-[var(--color-border)]',
  success: 'bg-green-600/10 text-green-700 border border-green-600/20',
  warning: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
};

export function Badge({
  variant = 'muted',
  className = '',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      {...props}
      className={[
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        styles[variant],
        className,
      ].join(' ')}
    />
  );
}
