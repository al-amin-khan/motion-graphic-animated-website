import { motion, useReducedMotion } from 'motion/react'
import { cn } from '../../lib/cn'

type SquiggleProps = {
  className?: string
  delay?: number
  strokeWidth?: number
}

/** Hand-drawn underline that draws itself when it scrolls into view. */
export function Squiggle({ className, delay = 0.35, strokeWidth = 7 }: SquiggleProps) {
  const reduce = useReducedMotion()

  return (
    <svg
      viewBox="0 0 240 22"
      fill="none"
      className={cn('h-[0.18em] w-full', className)}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <motion.path
        d="M4 15.5C42 5.5 78 4 116 10.5c38 6.5 78 6 120-4"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={reduce ? { pathLength: 1 } : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  )
}

type SparkleProps = {
  className?: string
  delay?: number
}

/** Four-point sparkle that pops in. */
export function Sparkle({ className, delay = 0.2 }: SparkleProps) {
  const reduce = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={cn('size-6', className)}
      aria-hidden="true"
      initial={reduce ? false : { scale: 0, rotate: -30 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay, ease: [0.34, 1.56, 0.64, 1] }}
    >
      <path
        d="M12 1.8c1.1 6.3 4.4 9.5 10.2 10.2-5.8.8-9.1 4-10.2 10.2C10.9 16 7.6 12.8 1.8 12 7.6 11.3 10.9 8.1 12 1.8Z"
        fill="currentColor"
      />
    </motion.svg>
  )
}

type CloudProps = {
  className?: string
  outline?: boolean
}

export function Cloud({ className, outline = false }: CloudProps) {
  return (
    <svg
      viewBox="0 0 120 58"
      className={cn('h-auto', className)}
      fill={outline ? 'none' : 'currentColor'}
      stroke={outline ? 'currentColor' : 'none'}
      strokeWidth={outline ? 3.5 : 0}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 54C9 54 2 46.5 2 37.5 2 28.5 9 22 18.5 22 20 11 28.5 4 39.5 4 51 4 60.5 11.5 62.5 22.5 65.5 19 70 17 75 17 85.5 17 93.5 24.5 94 34.5 105.5 34.5 113 40.5 113 47.5c0 4-2.5 6.5-7.5 6.5H21Z" />
    </svg>
  )
}
