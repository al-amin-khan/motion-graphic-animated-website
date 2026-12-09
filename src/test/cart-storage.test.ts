import { describe, expect, it } from 'vitest'
import type { CartState } from '../lib/cart'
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

const DEFAULT: CartState = { version: 1, variantKey: 'peach', lines: [] }

describe('readCart', () => {
  it('migrates a legacy cart', () => {
    const store = fakeStore('{"variantKey":"mint","cartCount":2}')
    expect(readCart(store)).toEqual({
      version: 1,
      variantKey: 'mint',
      lines: [{ key: 'mint', qty: 2 }],
    })
  })

  it('returns the default for empty or corrupt storage', () => {
    expect(readCart(fakeStore())).toEqual(DEFAULT)
    expect(readCart(fakeStore('{'))).toEqual(DEFAULT)
    expect(readCart(fakeStore('{"variantKey":"nope","cartCount":-4}'))).toEqual(DEFAULT)
  })

  it('drops unknown variants and clamps qty', () => {
    const raw = JSON.stringify({
      version: 1,
      variantKey: 'oat',
      lines: [
        { key: 'nope', qty: 2 },
        { key: 'mint', qty: -3 },
      ],
    })
    expect(readCart(fakeStore(raw))).toEqual({
      version: 1,
      variantKey: 'oat',
      lines: [{ key: 'mint', qty: 1 }],
    })
  })

  it('survives a throwing localStorage getter', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('storage blocked')
      },
    })

    try {
      expect(readCart()).toEqual(DEFAULT)
      expect(() => writeCart(DEFAULT)).not.toThrow()
    } finally {
      Reflect.deleteProperty(window, 'localStorage')
    }
  })

  it('round-trips a versioned cart', () => {
    const store = fakeStore()
    const cart: CartState = {
      version: 1,
      variantKey: 'mint',
      lines: [{ key: 'mint', qty: 3 }],
    }
    writeCart(cart, store)
    expect(readCart(store)).toEqual(cart)
  })
})
