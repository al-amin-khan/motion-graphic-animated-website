import { useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { VariantKey } from '../data/site'
import { cartReducer, type CartState } from '../lib/cart'
import { readCart, writeCart } from '../lib/cart-storage'
import { ShopContext } from './shop-context'

function initialCart(): CartState {
  if (typeof window === 'undefined') return { variantKey: 'peach', cartCount: 0 }
  return readCart(window.localStorage) ?? { variantKey: 'peach', cartCount: 0 }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, initialCart)
  const { variantKey, cartCount } = cart

  useEffect(() => {
    writeCart(window.localStorage, cart)
  }, [cart])

  const setVariantKey = useCallback((key: VariantKey) => {
    dispatch({ type: 'setVariant', key })
  }, [])

  const addToCart = useCallback((qty: number) => {
    dispatch({ type: 'add', qty })
  }, [])

  const value = useMemo(
    () => ({ variantKey, setVariantKey, cartCount, addToCart }),
    [variantKey, cartCount, setVariantKey, addToCart],
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
