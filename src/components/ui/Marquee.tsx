import { cn } from '../../lib/cn'

type MarqueeProps = {
  items: string[]
  className?: string
  itemClassName?: string
  separator?: 'star' | 'drop' | 'dot'
  slow?: boolean
}

export function Marquee({
  items,
  className,
  itemClassName,
  separator = 'star',
  slow = false,
}: MarqueeProps) {
  const groups = [0, 1]

  return (
    <div className={cn('marquee-group relative w-full overflow-hidden', className)}>
      <div className={cn('marquee-track', slow && 'marquee-track--slow')} aria-hidden="true">
        {groups.map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {items.map((item, index) => (
              <div key={`${group}-${item}-${index}`} className="flex items-center">
                <span
                  className={cn(
                    'px-5 font-display text-sm font-bold tracking-[0.16em] uppercase whitespace-nowrap sm:text-base',
                    itemClassName,
                  )}
                >
                  {item}
                </span>
                <span className="shrink-0 opacity-90">
                  {separator === 'star' && (
                    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 1.5c1.1 6.2 4.3 9.4 10.5 10.5-6.2 1.1-9.4 4.3-10.5 10.5C10.9 16.3 7.7 13.1 1.5 12 7.7 10.9 10.9 7.7 12 1.5Z"
                        fill="currentColor"
                      />
                    </svg>
                  )}
                  {separator === 'drop' && (
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 2c3.6 4.7 6.2 7.8 6.2 11a6.2 6.2 0 0 1-12.4 0C5.8 9.8 8.4 6.7 12 2Z"
                        fill="currentColor"
                      />
                    </svg>
                  )}
                  {separator === 'dot' && <span className="block size-2 rounded-full bg-current" />}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">{items.join(', ')}</span>
    </div>
  )
}
