import type { VariantKey } from '../data/site'

export type CartState = {
  variantKey: VariantKey
  cartCount: number
}

export type CartAction =
  { type: 'add'; qty: number } | { type: 'setVariant'; key: VariantKey } | { type: 'reset' }

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const qty = Math.max(0, Math.floor(action.qty))
      return qty > 0 ? { ...state, cartCount: state.cartCount + qty } : state
    }
    case 'setVariant':
      return { ...state, variantKey: action.key }
    case 'reset':
      return { ...state, cartCount: 0 }
    default:
      return state
  }
}
