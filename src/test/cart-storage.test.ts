import { describe, expect, it } from 'vitest'
import { readCart, writeCart } from '../lib/cart-storage'

function fakeStore(initial?: string) {
  let value = initial ?? null
  return {
    getItem: (_key: string) => value,
    setItem: (_key: string, next: string) => {
      value = next
    },
  }
}

describe('readCart', () => {
  it('returns null when nothing is stored', () => {
    expect(readCart(fakeStore())).toBeNull()
  })

  it('reads a valid cart', () => {
    const store = fakeStore('{"variantKey":"mint","cartCount":3}')
    expect(readCart(store)).toEqual({ variantKey: 'mint', cartCount: 3 })
  })

  it('ignores invalid stored values', () => {
    expect(readCart(fakeStore('{'))).toBeNull()
    expect(readCart(fakeStore('{"variantKey":"nope","cartCount":-4}'))).toEqual({
      variantKey: 'peach',
      cartCount: 0,
    })
    expect(readCart(fakeStore('{"variantKey":"oat","cartCount":null}'))).toEqual({
      variantKey: 'oat',
      cartCount: 0,
    })
  })

  it('round-trips a cart', () => {
    const store = fakeStore()
    writeCart(store, { variantKey: 'peach', cartCount: 2 })
    expect(readCart(store)).toEqual({ variantKey: 'peach', cartCount: 2 })
  })
})
