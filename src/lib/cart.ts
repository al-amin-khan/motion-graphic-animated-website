import { VARIANTS, type VariantKey } from '../data/site'

export type CartLine = { key: VariantKey; qty: number }

export type CartState = {
  version: 1
  variantKey: VariantKey
  lines: CartLine[]
}

export type CartAction =
  | { type: 'add'; key: VariantKey; qty: number }
  | { type: 'setQty'; key: VariantKey; qty: number }
  | { type: 'remove'; key: VariantKey }
  | { type: 'setVariant'; key: VariantKey }
  | { type: 'reset' }

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1
  return Math.min(9, Math.max(1, Math.floor(qty)))
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const qty = Math.max(0, Math.floor(action.qty))
      if (qty === 0 || !VARIANTS.some((variant) => variant.key === action.key)) return state
      const existing = state.lines.find((line) => line.key === action.key)
      return {
        ...state,
        lines: existing
          ? state.lines.map((line) =>
              line.key === action.key ? { ...line, qty: clampQty(line.qty + qty) } : line,
            )
          : [...state.lines, { key: action.key, qty: clampQty(qty) }],
      }
    }
    case 'setQty':
      return {
        ...state,
        lines: state.lines.map((line) =>
          line.key === action.key ? { ...line, qty: clampQty(action.qty) } : line,
        ),
      }
    case 'remove':
      return { ...state, lines: state.lines.filter((line) => line.key !== action.key) }
    case 'setVariant':
      return { ...state, variantKey: action.key }
    case 'reset':
      return { ...state, lines: [] }
    default:
      return state
  }
}

export function lineCount(state: CartState): number {
  return state.lines.reduce((total, line) => total + line.qty, 0)
}

export function subtotal(state: CartState, price: number): number {
  return lineCount(state) * price
}
