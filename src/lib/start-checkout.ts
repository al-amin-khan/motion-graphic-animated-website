import { CHECKOUT_COPY } from '../data/site'
import type { CartLine } from './cart'

/** Set only when this browser actually starts a Checkout Session. */
export const CHECKOUT_MARKER = 'hapi-checkout-pending'
const CHECKOUT_WINDOW_MS = 2 * 60 * 60 * 1000

/** True when this browser started a checkout recently enough to own a success return. */
export function checkoutStartedRecently(now = Date.now()): boolean {
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_MARKER)
    if (!raw) return false
    const startedAt = Number(raw)
    if (!Number.isFinite(startedAt)) return false
    const elapsed = now - startedAt
    return elapsed >= 0 && elapsed < CHECKOUT_WINDOW_MS
  } catch {
    return false
  }
}

export function clearCheckoutMarker(): void {
  try {
    window.sessionStorage.removeItem(CHECKOUT_MARKER)
  } catch {
    // Nothing to clean up when storage is unavailable.
  }
}

export async function startCheckout(lines: CartLine[]): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lines }),
    })
  } catch {
    throw new Error(CHECKOUT_COPY.unavailable)
  }

  const data = (await response.json().catch(() => ({}))) as { url?: string }
  if (!response.ok || !data.url) throw new Error(CHECKOUT_COPY.unavailable)

  try {
    window.sessionStorage.setItem(CHECKOUT_MARKER, String(Date.now()))
  } catch {
    // Private mode: the success page still shows the message, it just will not clear the cart.
  }
  window.location.assign(data.url)
}
