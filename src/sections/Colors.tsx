import { motion, useReducedMotion } from 'motion/react'
import { Bottle } from '../components/brand/Bottle'
import { VariantPicker } from '../components/brand/VariantPicker'
import { Button } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Icon } from '../components/ui/Icons'
import { SplitHeading } from '../components/ui/motion-primitives'
import { useShop } from '../context/shop-context'
import { PRICE, getVariant } from '../data/site'
import { scrollToId } from '../lib/scroll'

export function Colors() {
  const { variantKey, setVariantKey } = useShop()
  const variant = getVariant(variantKey)
  const reduce = useReducedMotion()

  return (
    <section
      id="colors"
      aria-labelledby="colors-heading"
      className="relative overflow-hidden bg-cream py-20 md:py-28"
    >
      <div className="container-hapi">
        <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div className="relative order-1 lg:order-1">
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 size-[min(82vw,430px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                backgroundColor: variant.bodyLight,
                transition: 'background-color 500ms ease',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 size-[min(88vw,470px)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-ink/15 spin-slow"
            />

            <motion.div
              key={variant.key}
              initial={reduce ? false : { scale: 0.94, rotate: -5 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 210, damping: 15 }}
              className="relative mx-auto h-[clamp(250px,32vh,420px)] w-fit lg:h-[clamp(360px,52vh,520px)]"
            >
              <Bottle variant={variant} className="h-full" />
            </motion.div>

            <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-ink bg-cream px-3 py-1.5 whitespace-nowrap shadow-[3px_3px_0_0_var(--color-ink)] sm:px-4">
              <span className="size-2 shrink-0 rounded-full bg-teal-600" />
              <span className="font-display text-[0.58rem] font-bold tracking-[0.14em] text-ink/70 uppercase sm:text-[0.65rem]">
                In stock · ships in 1–2 days
              </span>
            </div>
          </div>

          <div className="order-2 lg:order-2">
            <Eyebrow dotClassName="bg-peach-500">Four moods · one bottle</Eyebrow>
            <SplitHeading
              text="Pick your mood."
              level={2}
              className="mt-5 text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.95] font-extrabold"
            />
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-ink/65">
              Same bottle, same 24-hour cold, same lifetime warranty. Only the colour changes, and
              somehow that changes everything.
            </p>

            <div className="mt-7">
              <VariantPicker
                value={variantKey}
                onChange={setVariantKey}
                className="max-w-[24rem]"
              />
            </div>

            <div
              className="mt-6 min-h-[6.5rem] rounded-2xl border-2 border-ink bg-white/55 p-5 shadow-[3px_3px_0_0_var(--color-ink)]"
              aria-live="polite"
            >
              <motion.div
                key={variant.key}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-extrabold tracking-tight">
                    {variant.name}
                  </h3>
                  <span className="font-display text-lg font-bold">${PRICE}</span>
                </div>
                <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink/60">{variant.blurb}</p>
              </motion.div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button size="lg" onClick={() => scrollToId('buy')}>
                Get {variant.name} — ${PRICE}
                <Icon
                  name="arrow"
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </Button>
              <span className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-ink/45">
                <Icon name="shield" className="size-4" />
                Lifetime warranty included
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
