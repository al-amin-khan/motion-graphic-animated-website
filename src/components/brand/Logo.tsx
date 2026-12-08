import { cn } from '../../lib/cn'

type LogoProps = {
  className?: string
  tone?: 'ink' | 'light'
  showWordmark?: boolean
}

export function Logo({ className, tone = 'ink', showWordmark = true }: LogoProps) {
  const stroke = tone === 'light' ? '#FBF4E6' : '#241F2B'
  const text = tone === 'light' ? 'text-cream' : 'text-ink'

  return (
    <span className={cn('inline-flex select-none items-center gap-2', className)}>
      <svg viewBox="0 0 34 38" className="h-9 w-8 shrink-0" aria-hidden="true">
        <path
          d="M17 2.2C17 2.2 4.2 15.6 4.2 24a12.8 12.8 0 0 0 25.6 0C29.8 15.6 17 2.2 17 2.2Z"
          fill="#8FDCCF"
          stroke={stroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 23.2c1.1 2.5 3.2 4 5.9 4 2.6 0 4.5-1.2 5.7-3.4"
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="13.1" cy="19" r="1.5" fill={stroke} />
        <circle cx="20.9" cy="19" r="1.5" fill={stroke} />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            'font-display text-[1.7rem] leading-none font-extrabold tracking-[-0.07em]',
            text,
          )}
        >
          hapi<span className="text-peach-400">.</span>
        </span>
      )}
    </span>
  )
}
