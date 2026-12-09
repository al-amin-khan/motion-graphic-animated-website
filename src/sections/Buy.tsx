import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Bottle } from '../components/brand/Bottle'
import { VariantPicker } from '../components/brand/VariantPicker'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icons'
import { Stars } from '../components/ui/Stars'
import { useShop } from '../context/shop-context'
import { CHECKOUT_COPY, PERKS, PRICE, getVariant } from '../data/site'
import { subtotal } from '../lib/cart'
import { startCheckout } from '../lib/start-checkout'

export function Buy() {
  const { variantKey, setVariantKey, addToCart, cart } = useShop()
  const [busy, setBusy] = useState(false)
  const variant = getVariant(variantKey)
  const [qty, setQty] = useState(1)
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const notify = (message: string) => {
    setToast(message)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 3800)
  }

  const handleCheckout = async () => {
    if (cart.lines.length === 0) {
      notify('Add a bottle to your bag first.')
      return
    }
    setBusy(true)
    try {
      await startCheckout(cart.lines)
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : CHECKOUT_COPY.error)
      setBusy(false)
    }
  }

  const handleAdd = () => {
    const current = cart.lines.find((line) => line.key === variantKey)?.qty ?? 0
    const added = Math.min(qty, Math.max(0, 9 - current))
    if (added === 0) {
      notify(`Your bag already has the max of 9 ${variant.name}.`)
      return
    }
    addToCart(added)
    notify(`Added ${added} × ${variant.name} to your bag.`)
  }

  return (
    <section
      id="buy"
      aria-labelledby="buy-heading"
      className="relative overflow-hidden bg-teal-800 py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #FBF4E6 1px, transparent 0)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="container-hapi relative">
        <div className="sticker-lg grid overflow-hidden rounded-[2rem] bg-cream md:grid-cols-[0.92fr_1.08fr]">
          <div className="relative flex items-center justify-center overflow-hidden bg-mint-200 p-6 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 size-[min(74vw,340px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                backgroundColor: variant.bodyLight,
                transition: 'background-color 500ms ease',
              }}
            />
            <div className="absolute top-5 left-5 z-10">
              <span className="sticker-sm inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-[0.6rem] font-extrabold tracking-[0.1em] uppercase">
                <span className="size-1.5 rounded-full bg-teal-600" />
                In stock
              </span>
            </div>
            <div className="absolute right-5 bottom-5 z-10">
              <span className="sticker-sm inline-flex rotate-3 items-center gap-1.5 rounded-full bg-butter px-3 py-1.5 text-[0.6rem] font-extrabold">
                Free sticker sheet
              </span>
            </div>

            <motion.div
              key={variant.key}
              initial={{ scale: 0.96, rotate: -3 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 16 }}
              className="relative h-[clamp(320px,44vh,470px)]"
            >
              <Bottle variant={variant} className="h-full" />
            </motion.div>
          </div>

          <div className="p-6 sm:p-9">
            <div className="flex flex-wrap items-center gap-2.5">
              <Stars size={13} />
              <span className="text-[0.7rem] font-semibold text-ink/60">4.9 · 2,148 reviews</span>
            </div>

            <h2
              id="buy-heading"
              className="mt-3 font-display text-[clamp(2.1rem,4.2vw,3.2rem)] leading-[0.95] font-extrabold"
            >
              The Happy Bottle
            </h2>
            <p className="mt-2 text-[0.86rem] font-medium text-ink/55">
              750 ml · 24 hours cold · 92% recycled steel
            </p>

            <div className="mt-5 flex items-end gap-3">
              <span className="font-display text-4xl leading-none font-extrabold tracking-tight">
                ${PRICE}
              </span>
              <span className="pb-1 text-[0.72rem] font-medium text-ink/45">
                or 4 × $10.50 · free returns
              </span>
            </div>

            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-display text-[0.6rem] font-bold tracking-[0.2em] text-ink/45 uppercase">
                  Colour
                </span>
                <span className="text-[0.68rem] font-semibold text-ink/55">{variant.name}</span>
              </div>
              <VariantPicker
                value={variantKey}
                onChange={setVariantKey}
                showNames={false}
                size="md"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border-2 border-ink bg-white/60">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  disabled={qty <= 1}
                  className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Icon name="minus" className="size-4" strokeWidth={2.6} />
                </button>
                <span
                  className="w-7 text-center font-display text-sm font-extrabold tabular-nums"
                  aria-live="polite"
                >
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(9, value + 1))}
                  disabled={qty >= 9}
                  className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ink/5 disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Icon name="plus" className="size-4" strokeWidth={2.6} />
                </button>
              </div>

              <Button size="lg" className="min-w-[12rem] flex-1" onClick={handleAdd}>
                Add {qty > 1 ? `${qty} ` : ''}to bag · ${PRICE * qty}
                <Icon name="bag" className="size-4" />
              </Button>
              <Button
                variant="cream"
                size="lg"
                className="min-w-[11rem]"
                disabled={busy || cart.lines.length === 0}
                onClick={handleCheckout}
              >
                {busy ? 'Opening checkout…' : `Checkout · $${subtotal(cart, PRICE) / 100}`}
                <Icon name="arrow" className="size-4" />
              </Button>
            </div>

            <ul className="mt-6 space-y-2.5 border-t-2 border-ink/10 pt-5">
              {PERKS.map((perk) => (
                <li
                  key={perk}
                  className="flex items-start gap-2.5 text-[0.78rem] leading-snug font-medium text-ink/65"
                >
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-mint-300">
                    <Icon name="check" className="size-2.5 text-ink" strokeWidth={3.2} />
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-cream/50">
          <span className="inline-flex items-center gap-2 text-[0.68rem] font-semibold">
            <Icon name="shield" className="size-4" />
            Secure checkout
          </span>
          <span className="inline-flex items-center gap-2 text-[0.68rem] font-semibold">
            <Icon name="leaf" className="size-4" />
            Climate-neutral delivery
          </span>
          <span className="inline-flex items-center gap-2 text-[0.68rem] font-semibold">
            <Icon name="drop" className="size-4" />
            1% of sales to clean water projects
          </span>
        </div>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="pointer-events-auto flex items-center gap-3 rounded-full border-2 border-ink bg-cream py-2 pr-5 pl-2 shadow-[4px_4px_0_0_var(--color-ink)]"
              role="status"
              aria-live="polite"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-mint-300">
                <Icon name="check" className="size-4" strokeWidth={3} />
              </span>
              <p className="text-[0.78rem] font-bold text-ink">{toast}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
