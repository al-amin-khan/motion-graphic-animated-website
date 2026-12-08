import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Logo } from '../brand/Logo'

let introPlayed = false

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function Preloader() {
  const [visible, setVisible] = useState(() => !introPlayed && !prefersReducedMotion())
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!visible) return
    introPlayed = true

    const duration = 1150
    const start = performance.now()
    let frame = 0
    let timeout = 0

    const tick = (now: number) => {
      const value = Math.min(1, (now - start) / duration)
      setProgress(value)
      if (value < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        timeout = window.setTimeout(() => setVisible(false), 200)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timeout)
    }
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-cream"
          role="status"
          aria-live="polite"
          aria-label="Loading HAPI"
        >
          <div className="flex flex-col items-center gap-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <Logo />
            </motion.div>

            <div className="h-2.5 w-44 overflow-hidden rounded-full border-2 border-ink bg-cream-200">
              <div
                className="h-full origin-left rounded-full bg-mint-500"
                style={{ transform: `scaleX(${Math.max(progress, 0.04)})` }}
              />
            </div>

            <p className="font-display text-[0.65rem] font-bold tracking-[0.3em] text-ink/45 uppercase">
              Pouring the good stuff
            </p>
          </div>

          <span
            className="absolute right-6 bottom-6 font-display text-sm font-bold tabular-nums text-ink/35 sm:right-10 sm:bottom-8"
            aria-hidden="true"
          >
            {String(Math.round(progress * 100)).padStart(3, '0')}%
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
