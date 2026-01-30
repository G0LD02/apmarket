import * as React from 'react';

type Props = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = '', ...props }: Props) {
  return (
    <input
      {...props}
      className={[
        'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2.5 text-sm',
        'shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent',
        'placeholder:text-[var(--color-text-muted)]',
        className,
      ].join(' ')}
    />
  );
}
