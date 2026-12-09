import { VARIANTS, type VariantKey } from '../data/site'
import { clampQty, type CartState } from './cart'

const STORAGE_KEY = 'hapi-cart'

export function defaultCart(): CartState {
  return { version: 1, variantKey: 'peach', lines: [] }
}

function isVariantKey(value: unknown): value is VariantKey {
  return typeof value === 'string' && VARIANTS.some((variant) => variant.key === value)
}

/** Reads the cart defensively, migrating the original count-based shape on sight. */
export function readCart(storage?: Pick<Storage, 'getItem'>): CartState {
  try {
    const raw = (storage ?? window.localStorage).getItem(STORAGE_KEY)
    if (!raw) return defaultCart()

    const parsed = JSON.parse(raw) as Record<string, unknown>
    const variantKey = isVariantKey(parsed.variantKey) ? parsed.variantKey : 'peach'

    if (typeof parsed.cartCount === 'number' && Number.isFinite(parsed.cartCount)) {
      const qty = Math.max(0, Math.floor(parsed.cartCount))
      return {
        version: 1,
        variantKey,
        lines: qty > 0 ? [{ key: variantKey, qty: clampQty(qty) }] : [],
      }
    }

    const lines = Array.isArray(parsed.lines)
      ? parsed.lines.flatMap((line) => {
          if (typeof line !== 'object' || line === null) return []
          const candidate = line as Record<string, unknown>
          if (!isVariantKey(candidate.key)) return []
          const qty =
            typeof candidate.qty === 'number' && Number.isFinite(candidate.qty)
              ? clampQty(candidate.qty)
              : 1
          return [{ key: candidate.key, qty }]
        })
      : []

    return { version: 1, variantKey, lines }
  } catch {
    return defaultCart()
  }
}

export function writeCart(cart: CartState, storage?: Pick<Storage, 'setItem'>): void {
  try {
    ;(storage ?? window.localStorage).setItem(STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Private mode or storage quota: the cart still works for this session.
  }
}
