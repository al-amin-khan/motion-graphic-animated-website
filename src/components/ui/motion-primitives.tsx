import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  once?: boolean
}

export function Reveal({ children, className, delay = 0, y = 26, once = true }: RevealProps) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-8% 0px -8% 0px' }}
      transition={{
        duration: reduce ? 0.01 : 0.75,
        delay: reduce ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  )
}

type SplitHeadingProps = {
  text: string
  className?: string
  level?: 1 | 2 | 3
  delay?: number
  id?: string
}

/** Word-by-word mask reveal. Each word sits in its own clipping box. */
export function SplitHeading({ text, className, level = 2, delay = 0, id }: SplitHeadingProps) {
  const reduce = useReducedMotion()
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3'
  const words = text.split(' ')

  return (
    <Tag className={className} aria-label={text} id={id}>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom"
          >
            <motion.span
              className="inline-block will-change-transform"
              initial={reduce ? false : { y: '115%', rotate: 2.5 }}
              whileInView={{ y: '0%', rotate: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{
                duration: 0.95,
                delay: delay + index * 0.055,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
              {index < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  )
}

type WordRevealProps = {
  text: string
  className?: string
  wordClassName?: string
  delay?: number
  stagger?: number
}

/** Inline word reveal for headings that need custom markup per line. */
export function WordReveal({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.07,
}: WordRevealProps) {
  const reduce = useReducedMotion()

  return (
    <span className={cn('inline-flex flex-wrap', className)}>
      {text.split(' ').map((word, index) => (
        <span
          key={`${word}-${index}`}
          className={cn(
            'inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom',
            wordClassName,
          )}
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={reduce ? false : { y: '115%', rotate: 2 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{
              duration: 1,
              delay: delay + index * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {index < text.split(' ').length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}
