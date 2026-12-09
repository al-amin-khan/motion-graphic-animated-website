import { useEffect, useState } from 'react'
import { useShop } from '../../context/shop-context'
import { CHECKOUT_COPY } from '../../data/site'

export function CheckoutNotice() {
  const status = new URLSearchParams(window.location.search).get('checkout')
  const [dismissed, setDismissed] = useState(false)
  const { clearCart } = useShop()

  useEffect(() => {
    if (status === 'success') clearCart()
  }, [status, clearCart])

  if (!status || dismissed) return null

  return (
    <div
      role="status"
      className="fixed top-20 left-1/2 z-[115] flex w-[min(92vw,32rem)] -translate-x-1/2 items-center justify-between gap-4 rounded-full border-2 border-ink bg-cream px-5 py-3 text-[0.8rem] font-bold shadow-[4px_4px_0_0_var(--color-ink)]"
    >
      <span>{status === 'success' ? CHECKOUT_COPY.success : CHECKOUT_COPY.cancelled}</span>
      <button
        type="button"
        onClick={() => {
          setDismissed(true)
          window.history.replaceState({}, '', window.location.pathname)
        }}
        className="shrink-0 text-ink/50 hover:text-ink"
        aria-label="Dismiss message"
      >
        ×
      </button>
    </div>
  )
}
