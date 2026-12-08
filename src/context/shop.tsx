import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { VARIANTS, type VariantKey } from '../data/site'
import { ShopContext } from './shop-context'

const STORAGE_KEY = 'hapi-cart'

type StoredCart = {
  variantKey: VariantKey
  cartCount: number
}

function readCart(): StoredCart | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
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

export function ShopProvider({ children }: { children: ReactNode }) {
  const [variantKey, setVariantKey] = useState<VariantKey>(() => readCart()?.variantKey ?? 'peach')
  const [cartCount, setCartCount] = useState(() => readCart()?.cartCount ?? 0)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ variantKey, cartCount }))
    } catch {
      // Private mode or storage quota: the cart still works for this session.
    }
  }, [variantKey, cartCount])

  const addToCart = useCallback((qty: number) => {
    setCartCount((count) => count + Math.max(0, Math.floor(qty)))
  }, [])

  const value = useMemo(
    () => ({ variantKey, setVariantKey, cartCount, addToCart }),
    [variantKey, cartCount, addToCart],
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
