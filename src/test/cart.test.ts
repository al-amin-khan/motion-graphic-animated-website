import { describe, expect, it } from 'vitest'
import { cartReducer, type CartState } from '../lib/cart'

const START: CartState = { variantKey: 'peach', cartCount: 1 }

describe('cartReducer', () => {
  it('adds a positive quantity', () => {
    expect(cartReducer(START, { type: 'add', qty: 2 })).toEqual({
      variantKey: 'peach',
      cartCount: 3,
    })
  })

  it('ignores a non-positive quantity', () => {
    expect(cartReducer(START, { type: 'add', qty: -5 })).toEqual(START)
  })

  it('changes the variant without changing the count', () => {
    expect(cartReducer(START, { type: 'setVariant', key: 'mint' })).toEqual({
      variantKey: 'mint',
      cartCount: 1,
    })
  })

  it('reset clears the count', () => {
    expect(cartReducer(START, { type: 'reset' })).toEqual({
      variantKey: 'peach',
      cartCount: 0,
    })
  })
})
