import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type EyebrowProps = {
  children: ReactNode
  className?: string
  dotClassName?: string
}

export function Eyebrow({ children, className, dotClassName }: EyebrowProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border-2 border-ink/15 bg-white/45 px-3.5 py-1.5 font-display text-[0.68rem] font-bold tracking-[0.2em] text-ink/70 uppercase',
        className,
      )}
    >
      <span className={cn('size-1.5 shrink-0 rounded-full bg-teal-700', dotClassName)} />
      {children}
    </span>
  )
}
