import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { VariantKey } from '../data/site'
import { cartReducer, lineCount, type CartState } from '../lib/cart'
import { defaultCart, readCart, writeCart } from '../lib/cart-storage'
import { ShopContext } from './shop-context'

function initialCart(): CartState {
  if (typeof window === 'undefined') return defaultCart()
  return readCart()
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, initialCart)
  const [isCartOpen, setCartOpen] = useState(false)
  const cartTriggerRef = useRef<HTMLElement | null>(null)
  const { variantKey } = cart
  const cartCount = lineCount(cart)

  useEffect(() => {
    writeCart(cart)
  }, [cart])

  const setVariantKey = useCallback((key: VariantKey) => {
    dispatch({ type: 'setVariant', key })
  }, [])

  const addToCart = useCallback(
    (qty: number) => {
      dispatch({ type: 'add', key: cart.variantKey, qty })
    },
    [cart.variantKey],
  )

  const clearCart = useCallback(() => dispatch({ type: 'reset' }), [])

  const setQty = useCallback((key: VariantKey, qty: number) => {
    dispatch({ type: 'setQty', key, qty })
  }, [])

  const removeLine = useCallback((key: VariantKey) => {
    dispatch({ type: 'remove', key })
  }, [])

  const openCart = useCallback((trigger?: HTMLElement | null) => {
    cartTriggerRef.current = trigger ?? null
    setCartOpen(true)
  }, [])

  const closeCart = useCallback(() => {
    setCartOpen(false)
    cartTriggerRef.current?.focus()
  }, [])

  const value = useMemo(
    () => ({
      variantKey,
      setVariantKey,
      cart,
      cartCount,
      addToCart,
      clearCart,
      setQty,
      removeLine,
      isCartOpen,
      openCart,
      closeCart,
    }),
    [
      variantKey,
      setVariantKey,
      cart,
      cartCount,
      addToCart,
      clearCart,
      setQty,
      removeLine,
      isCartOpen,
      openCart,
      closeCart,
    ],
  )

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}
