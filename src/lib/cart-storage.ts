import { VARIANTS, type VariantKey } from '../data/site'

const STORAGE_KEY = 'hapi-cart'

export type StoredCart = {
  variantKey: VariantKey
  cartCount: number
}

/** Reads the cart defensively: corrupt or partial data never breaks the app. */
export function readCart(storage: Pick<Storage, 'getItem'>): StoredCart | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as Partial<StoredCart>
    const variantKey =
      typeof parsed.variantKey === 'string' &&
      VARIANTS.some((variant) => variant.key === parsed.variantKey)
        ? (parsed.variantKey as VariantKey)
        : 'peach'
    const cartCount =
      typeof parsed.cartCount === 'number' && Number.isFinite(parsed.cartCount)
        ? Math.max(0, Math.floor(parsed.cartCount))
        : 0

    return { variantKey, cartCount }
  } catch {
    return null
  }
}

export function writeCart(storage: Pick<Storage, 'setItem'>, cart: StoredCart): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Private mode or storage quota: the cart still works for this session.
  }
}
