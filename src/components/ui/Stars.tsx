import { cn } from '../../lib/cn'

type StarsProps = {
  className?: string
  size?: number
}

export function Stars({ className, size = 14 }: StarsProps) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, index) => (
        <svg key={index} width={size} height={size} viewBox="0 0 24 24">
          <path
            d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.6L12 17.6l-5.9 3.1 1.2-6.6L2.4 9.4l6.7-.9L12 2.4Z"
            fill="#FFD166"
            stroke="#241F2B"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  )
}
