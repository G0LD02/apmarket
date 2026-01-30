'use client';

type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  className?: string;
};

export function Button({
  children,
  onClick,
  disabled,
  variant = 'secondary',
  className,
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-all select-none';

  const variants = {
    primary:
      'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] active:scale-[0.98]',
    secondary:
      'bg-[var(--color-border)]/40 text-[var(--color-text)] hover:bg-[var(--color-border)]/70',
    outline:
      'border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-border)]/30',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:scale-[0.98]',
  };

  const disabledStyle = 'opacity-50 pointer-events-none';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[base, variants[variant], disabled && disabledStyle, className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </button>
  );
}
