import { createContext, useContext } from 'react'
import type { CartState } from '../lib/cart'
import type { VariantKey } from '../data/site'

export type ShopContextValue = {
  variantKey: VariantKey
  setVariantKey: (key: VariantKey) => void
  cart: CartState
  cartCount: number
  addToCart: (qty: number) => void
  clearCart: () => void
  setQty: (key: VariantKey, qty: number) => void
  removeLine: (key: VariantKey) => void
  isCartOpen: boolean
  openCart: (trigger?: HTMLElement | null) => void
  closeCart: () => void
}

export const ShopContext = createContext<ShopContextValue | null>(null)

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used inside <ShopProvider>')
  return context
}
