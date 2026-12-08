import { PRICE } from '../data/site'
import { cartReducer, lineCount, subtotal, type CartState } from '../lib/cart'
import { describe, expect, it } from 'vitest'

const START: CartState = {
  version: 1,
  variantKey: 'peach',
  lines: [{ key: 'peach', qty: 1 }],
}

describe('cartReducer', () => {
  it('adds to an existing line', () => {
    expect(cartReducer(START, { type: 'add', key: 'peach', qty: 2 })).toEqual({
      version: 1,
      variantKey: 'peach',
      lines: [{ key: 'peach', qty: 3 }],
    })
  })

  it('adds a new line', () => {
    expect(cartReducer(START, { type: 'add', key: 'mint', qty: 1 })).toEqual({
      version: 1,
      variantKey: 'peach',
      lines: [
        { key: 'peach', qty: 1 },
        { key: 'mint', qty: 1 },
      ],
    })
  })

  it('clamps setQty between 1 and 9', () => {
    expect(cartReducer(START, { type: 'setQty', key: 'peach', qty: 20 }).lines[0]?.qty).toBe(9)
    expect(cartReducer(START, { type: 'setQty', key: 'peach', qty: -2 }).lines[0]?.qty).toBe(1)
  })

  it('removes only the matching line', () => {
    const twoLines = cartReducer(START, { type: 'add', key: 'mint', qty: 1 })
    expect(cartReducer(twoLines, { type: 'remove', key: 'mint' })).toEqual(START)
  })

  it('changes the variant without touching lines', () => {
    expect(cartReducer(START, { type: 'setVariant', key: 'mint' })).toEqual({
      ...START,
      variantKey: 'mint',
    })
    expect(cartReducer(START, { type: 'setVariant', key: 'mint' }).lines).toBe(START.lines)
  })

  it('derives count and subtotal', () => {
    const twoLines = cartReducer(START, { type: 'add', key: 'mint', qty: 2 })
    expect(lineCount(twoLines)).toBe(3)
    expect(subtotal(twoLines, PRICE)).toBe(PRICE * 3)
  })
})
