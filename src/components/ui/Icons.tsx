import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type IconName =
  | 'snow'
  | 'leaf'
  | 'bottle'
  | 'shield'
  | 'sun'
  | 'laptop'
  | 'shoe'
  | 'dumbbell'
  | 'moon'
  | 'check'
  | 'arrow'
  | 'arrow-up-right'
  | 'plus'
  | 'minus'
  | 'close'
  | 'menu'
  | 'bag'
  | 'drop'
  | 'sparkle'

const paths: Record<IconName, ReactNode> = {
  snow: (
    <>
      <path d="M12 2v20" />
      <path d="M3.3 7l17.4 10" />
      <path d="M20.7 7L3.3 17" />
      <path d="M12 6.2L9.8 8.4M12 6.2l2.2 2.2M12 17.8l-2.2-2.2M12 17.8l2.2-2.2" />
    </>
  ),
  leaf: (
    <>
      <path d="M20.5 3.5C11 3.8 5 8.4 5 15.5c0 2 .6 3.6 1.4 4.8" />
      <path d="M20.5 3.5c0 9.5-5.2 14-12.5 14" />
      <path d="M8.5 13.5c2.5-.3 5-1.8 6.8-4.2" />
    </>
  ),
  bottle: (
    <>
      <path d="M9.5 2.5h5" />
      <path d="M10.2 2.5v3a3 3 0 0 1-.7 1.9l-1 1.4A4 4 0 0 0 7.6 11v8a3 3 0 0 0 3 3h2.8a3 3 0 0 0 3-3v-8a4 4 0 0 0-.9-2.5l-1-1.3a3 3 0 0 1-.7-1.9v-3" />
      <path d="M7.8 11.5h8.4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.8l7 2.9v5.1c0 4.6-2.9 7.8-7 9.4-4.1-1.6-7-4.8-7-9.4V5.7l7-2.9Z" />
      <path d="M8.8 11.8l2.2 2.2 4.3-4.4" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7" />
    </>
  ),
  laptop: (
    <>
      <rect x="4" y="4.5" width="16" height="11" rx="2" />
      <path d="M2 19.5h20" />
    </>
  ),
  shoe: (
    <>
      <path d="M3 16.5h18c0-1.9-1.7-2.9-3.8-3.7l-4.4-2.2-2.1 1.9L6 11.2a3 3 0 0 0-3 3v2.3Z" />
      <path d="M3 19.5h18" />
      <path d="M9.5 13.2l1.6 1.4M12.5 12l1.7 1.5" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M3 9.5v5M6.2 7v10M17.8 7v10M21 9.5v5M6.2 12h11.6" />
    </>
  ),
  moon: (
    <>
      <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z" />
    </>
  ),
  check: <path d="M4.8 12.6l4.6 4.6L19.2 7" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  'arrow-up-right': <path d="M7 17L17 7M8.2 7H17v8.8" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  menu: <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />,
  bag: (
    <>
      <path d="M5.2 8h13.6l1 12.2a1.6 1.6 0 0 1-1.6 1.8H5.8a1.6 1.6 0 0 1-1.6-1.8L5.2 8Z" />
      <path d="M8.6 8V6.2a3.4 3.4 0 0 1 6.8 0V8" />
    </>
  ),
  drop: <path d="M12 2.2c3.5 4.6 6 7.6 6 10.7a6 6 0 0 1-12 0c0-3.1 2.5-6.1 6-10.7Z" />,
  sparkle: (
    <path d="M12 1.8c1.1 6.3 4.4 9.5 10.2 10.2-5.8.8-9.1 4-10.2 10.2C10.9 16 7.6 12.8 1.8 12 7.6 11.3 10.9 8.1 12 1.8Z" />
  ),
}

type IconProps = {
  name: IconName
  className?: string
  strokeWidth?: number
}

export function Icon({ name, className = 'size-6', strokeWidth = 2.1 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn(className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  )
}
