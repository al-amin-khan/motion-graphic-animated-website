import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useShop } from '../../context/shop-context'
import { CHECKOUT_COPY, PRICE, getVariant } from '../../data/site'
import { subtotal } from '../../lib/cart'
import { startCheckout } from '../../lib/start-checkout'
import { setScrollLocked } from '../../lib/scroll'
import { useFocusTrap } from '../../lib/use-focus-trap'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icons'

export function CartDrawer() {
  const { cart, cartCount, isCartOpen, closeCart, setQty, removeLine } = useShop()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const total = subtotal(cart, PRICE)

  const handleCheckout = async () => {
    setBusy(true)
    setError(null)
    try {
      await startCheckout(cart.lines)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : CHECKOUT_COPY.error)
      setBusy(false)
    }
  }

  useFocusTrap(dialogRef, isCartOpen, closeCart, closeRef)

  useEffect(() => {
    setScrollLocked(isCartOpen)
    return () => setScrollLocked(false)
  }, [isCartOpen])

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Your bag"
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 top-0 z-[100] max-h-[100svh] overflow-y-auto rounded-b-[2rem] border-b-2 border-ink bg-cream p-5 shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:p-8"
        >
          <div className="mx-auto max-w-2xl">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Your bag · {cartCount}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={closeCart}
                aria-label="Close bag"
                className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-white/70"
              >
                <Icon name="close" className="size-5" strokeWidth={2.4} />
              </button>
            </div>

            {cart.lines.length === 0 ? (
              <p className="mt-6 text-[0.9rem] text-ink/60">
                Your bag is empty. A happy bottle is waiting.
              </p>
            ) : (
              <ul className="mt-6 divide-y-2 divide-ink/10 border-y-2 border-ink/10">
                {cart.lines.map((line) => {
                  const variant = getVariant(line.key)
                  return (
                    <li key={line.key} className="flex items-center gap-3 py-4 sm:gap-5">
                      <span
                        aria-hidden="true"
                        className="size-11 shrink-0 rounded-full border-2 border-ink"
                        style={{ backgroundColor: variant.body }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[1rem] font-bold">{variant.name}</p>
                        <p className="text-[0.7rem] font-medium text-ink/50">${PRICE} each</p>
                      </div>
                      <div className="inline-flex shrink-0 items-center rounded-full border-2 border-ink bg-white/70">
                        <button
                          type="button"
                          onClick={() => setQty(line.key, line.qty - 1)}
                          disabled={line.qty <= 1}
                          aria-label={`Decrease ${variant.name} quantity`}
                          className="grid size-8 place-items-center rounded-full disabled:opacity-30"
                        >
                          <Icon name="minus" className="size-3.5" strokeWidth={2.6} />
                        </button>
                        <span
                          className="w-6 text-center text-[0.8rem] font-extrabold tabular-nums"
                          aria-live="polite"
                        >
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(line.key, line.qty + 1)}
                          disabled={line.qty >= 9}
                          aria-label={`Increase ${variant.name} quantity`}
                          className="grid size-8 place-items-center rounded-full disabled:opacity-30"
                        >
                          <Icon name="plus" className="size-3.5" strokeWidth={2.6} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeLine(line.key)
                          closeRef.current?.focus()
                        }}
                        aria-label={`Remove ${variant.name}`}
                        className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-white/70"
                      >
                        <Icon name="close" className="size-3.5" strokeWidth={2.4} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="mt-5 flex items-baseline justify-between font-display">
              <span className="text-[0.65rem] font-bold tracking-[0.2em] text-ink/50 uppercase">
                Subtotal
              </span>
              <span className="text-2xl font-extrabold">${total}</span>
            </div>
            <Button
              size="lg"
              className="mt-5 w-full"
              disabled={cart.lines.length === 0 || busy}
              onClick={handleCheckout}
            >
              {busy ? 'Opening checkout…' : `Checkout · $${total / 100}`}
              <Icon name="arrow" className="size-4" />
            </Button>
            {error && (
              <p
                role="alert"
                className="mt-3 text-center text-[0.72rem] font-semibold text-peach-600"
              >
                {error}
              </p>
            )}
            <p className="mt-3 text-center text-[0.7rem] text-ink/45">
              Payment is handled securely by Stripe. Card details never touch this site.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
