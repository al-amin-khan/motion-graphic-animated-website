import { useCallback, useMemo, useState, type ReactNode } from 'react'
import type { VariantKey } from '../data/site'
import { ShopContext } from './shop-context'

export function ShopProvider({ children }: { children: ReactNode }) {
  const [variantKey, setVariantKey] = useState<VariantKey>('peach')
  const [cartCount, setCartCount] = useState(0)

  const addToCart = useCallback((qty: number) => {
    setCartCount((count) => count + qty)
  }, [])

  const value = useMemo(
    () => ({ variantKey, setVariantKey, cartCount, addToCart }),
    [variantKey, cartCount, addToCart],
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
