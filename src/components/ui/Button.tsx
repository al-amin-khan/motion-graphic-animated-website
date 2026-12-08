import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type ButtonVariant = 'butter' | 'ink' | 'peach' | 'mint' | 'cream' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

const variantStyles: Record<ButtonVariant, string> = {
  butter: 'bg-butter text-ink hover:bg-butter-soft',
  ink: 'bg-ink text-cream hover:bg-ink-80',
  peach: 'bg-peach-400 text-ink hover:bg-peach-300',
  mint: 'bg-mint-400 text-ink hover:bg-mint-300',
  cream: 'bg-cream text-ink hover:bg-white',
  ghost: 'bg-transparent text-current hover:bg-ink/5',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'gap-1.5 px-4 py-2 text-[0.8rem]',
  md: 'gap-2 px-6 py-3 text-[0.95rem]',
  lg: 'gap-2.5 px-7 py-4 text-base sm:text-lg',
}

type ButtonProps = {
  children: ReactNode
  href?: string
  onClick?: () => void
  type?: 'button' | 'submit'
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  'aria-label'?: string
  disabled?: boolean
}

export function Button({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'butter',
  size = 'md',
  className,
  disabled,
  'aria-label': ariaLabel,
}: ButtonProps) {
  const classes = cn(
    'group inline-flex items-center justify-center rounded-full border-2 border-ink font-display font-bold tracking-tight btn-press whitespace-nowrap',
    variantStyles[variant],
    sizeStyles[size],
    disabled && 'pointer-events-none opacity-50',
    className,
  )

  if (href) {
    return (
      <a href={href} onClick={onClick} className={classes} aria-label={ariaLabel}>
        {children}
      </a>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={classes}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
