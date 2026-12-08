import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef, type PointerEvent } from 'react'
import { Bottle } from '../components/brand/Bottle'
import { MiloSticker } from '../components/brand/Milo'
import { HeroSky } from '../components/layout/HeroSky'
import { Button } from '../components/ui/Button'
import { Sparkle, Squiggle } from '../components/ui/Decor'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Icon } from '../components/ui/Icons'
import { Stars } from '../components/ui/Stars'
import { WordReveal } from '../components/ui/motion-primitives'
import { useShop } from '../context/shop-context'
import { HERO_META, PRICE, getVariant } from '../data/site'
import { cn } from '../lib/cn'
import { scrollToId } from '../lib/scroll'

export function Hero() {
  const { variantKey } = useShop()
  const variant = getVariant(variantKey)
  const reduce = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)

  const tiltX = useSpring(0, { stiffness: 110, damping: 18, mass: 0.5 })
  const tiltY = useSpring(0, { stiffness: 110, damping: 18, mass: 0.5 })
  const rotateX = useTransform(tiltY, [-1, 1], [8, -8])
  const rotateY = useTransform(tiltX, [-1, 1], [-10, 10])

  const { scrollY } = useScroll()
  const bottleDrift = useTransform(scrollY, [0, 700], [0, -70])
  const copyDrift = useTransform(scrollY, [0, 700], [0, 30])

  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    tiltX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    tiltY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const resetTilt = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-28 pb-16 md:pt-32 md:pb-20"
    >
      <HeroSky />

      <div className="container-hapi relative z-10 grid items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-4">
        <motion.div style={reduce ? undefined : { y: copyDrift }} className="relative">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
          >
            <Eyebrow dotClassName="bg-peach-500">{HERO_META.eyebrow}</Eyebrow>
          </motion.div>

          <h1
            id="hero-heading"
            className="mt-5 font-display text-[clamp(3.6rem,10.5vw,8.6rem)] leading-[0.82] font-extrabold tracking-[-0.055em] text-ink"
          >
            <span className="sr-only">Drink happy.</span>
            <span aria-hidden="true" className="block">
              <span className="block">
                <WordReveal text="Drink" delay={0.15} />
              </span>
              <span className="relative inline-block text-peach-500">
                <WordReveal text="happy." delay={0.28} />
                <Squiggle
                  className="absolute -bottom-[0.38em] left-0 w-[94%] text-peach-500/80"
                  delay={0.8}
                />
                <Sparkle
                  className="absolute -top-[0.18em] -right-[0.28em] size-7 text-butter sm:size-11"
                  delay={0.9}
                />
              </span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 max-w-[26rem] text-[1.02rem] leading-relaxed text-ink/70 sm:text-lg"
          >
            {HERO_META.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.68, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button size="lg" onClick={() => scrollToId('buy')}>
              Get yours — ${PRICE}
              <Icon
                name="arrow"
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Button>
            <Button variant="cream" size="lg" onClick={() => scrollToId('bottle')}>
              See what’s inside
              <Icon name="arrow-up-right" className="size-4" />
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="flex items-center gap-2">
              <Stars />
              <span className="text-[0.8rem] font-semibold text-ink/70">
                {HERO_META.rating} · {HERO_META.reviews} happy people
              </span>
            </div>
            <span className="hidden h-4 w-px bg-ink/20 sm:block" />
            <span className="text-[0.8rem] font-medium text-ink/50">
              Free shipping over $50 · 30-day guarantee
            </span>
          </motion.div>
        </motion.div>

        <div
          ref={stageRef}
          onPointerMove={handlePointer}
          onPointerLeave={resetTilt}
          className="relative mx-auto flex h-[clamp(330px,54vh,540px)] w-full max-w-[430px] touch-pan-y items-center justify-center [perspective:1000px] lg:h-[clamp(380px,62vh,620px)]"
        >
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 size-[min(78vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_40%,#F1FBF8_0%,#DFF6EF_55%,rgba(223,246,239,0)_72%)]"
          />

          <motion.div
            style={reduce ? undefined : { rotateX, rotateY, y: bottleDrift }}
            className="relative h-full will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.86, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={cn('h-full', !reduce && 'float-slow')}
            >
              <Bottle variant={variant} className="h-full" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.7, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ duration: 0.6, delay: 0.95, type: 'spring', stiffness: 220, damping: 18 }}
            className="absolute top-[16%] left-0 z-20 hidden sm:block"
          >
            <span className="sticker-sm inline-flex items-center gap-1.5 rounded-full bg-butter px-3.5 py-2 text-[0.7rem] font-extrabold whitespace-nowrap">
              <Icon name="snow" className="size-3.5" strokeWidth={2.6} />
              24h cold
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.7, rotate: 12 }}
            animate={{ opacity: 1, scale: 1, rotate: 6 }}
            transition={{ duration: 0.6, delay: 1.05, type: 'spring', stiffness: 220, damping: 18 }}
            className="absolute right-0 bottom-[24%] z-20 hidden sm:block"
          >
            <span className="sticker-sm inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-2 text-[0.7rem] font-extrabold whitespace-nowrap">
              <Icon name="leaf" className="size-3.5" strokeWidth={2.6} />
              92% recycled
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.15 }}
            className="absolute bottom-0 left-0 z-20 flex items-end gap-2"
          >
            <MiloSticker className="size-14 sm:size-[4.5rem]" />
            <span className="mb-3 -rotate-3 rounded-2xl rounded-bl-md border-2 border-ink bg-white px-3 py-2 text-[0.65rem] font-extrabold shadow-[3px_3px_0_0_var(--color-ink)] sm:text-[0.7rem]">
              I made this.
            </span>
          </motion.div>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollToId('bottle')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-3 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-ink/45 transition-colors hover:text-ink md:flex"
        aria-label="Scroll to the bottle breakdown"
      >
        <span className="font-display text-[0.6rem] font-bold tracking-[0.28em] uppercase">
          Keep scrolling
        </span>
        <span className="relative block h-8 w-px overflow-hidden bg-ink/20">
          <span className="absolute inset-x-0 top-0 h-3 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-ink/60" />
        </span>
      </motion.button>

      <style>{`
        @keyframes scrollcue {
          0% { transform: translateY(-100%); }
          60%, 100% { transform: translateY(220%); }
        }
      `}</style>
    </section>
  )
}
