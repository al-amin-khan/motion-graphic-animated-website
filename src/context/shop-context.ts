import { createContext, useContext } from 'react'
import type { VariantKey } from '../data/site'

export type ShopContextValue = {
  variantKey: VariantKey
  setVariantKey: (key: VariantKey) => void
  cartCount: number
  addToCart: (qty: number) => void
}

export const ShopContext = createContext<ShopContextValue | null>(null)

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used inside <ShopProvider>')
  return context
}
