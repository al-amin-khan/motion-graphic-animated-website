import { CHECKOUT_COPY } from '../data/site'
import type { CartLine } from './cart'

export async function startCheckout(lines: CartLine[]): Promise<void> {
  const response = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lines }),
  })

  const data = (await response.json().catch(() => ({}))) as { error?: string; url?: string }
  if (!response.ok || !data.url) {
    throw new Error(data.error || CHECKOUT_COPY.unavailable)
  }

  window.location.assign(data.url)
}
