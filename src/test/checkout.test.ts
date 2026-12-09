import { describe, expect, it } from 'vitest'
import { buildCheckoutParams, parseCart } from '../lib/checkout'

describe('parseCart', () => {
  it('accepts valid variant lines', () => {
    expect(parseCart([{ key: 'mint', qty: 2 }])).toEqual([{ key: 'mint', qty: 2 }])
  })

  it('rejects invalid cart lines', () => {
    expect(parseCart(null)).toBeNull()
    expect(parseCart('nope')).toBeNull()
    expect(parseCart([{ key: 'unknown', qty: 1 }])).toBeNull()
    expect(parseCart([{ key: 'mint', qty: 0 }])).toBeNull()
    expect(parseCart([{ key: 'mint', qty: 10 }])).toBeNull()
    expect(
      parseCart([
        { key: 'mint', qty: 1 },
        { key: 'peach', qty: 1 },
        { key: 'oat', qty: 1 },
        { key: 'midnight', qty: 1 },
        { key: 'mint', qty: 1 },
      ]),
    ).toBeNull()
  })
})

describe('buildCheckoutParams', () => {
  it('builds a server-priced session with US and European shipping', () => {
    const params = buildCheckoutParams([{ key: 'mint', qty: 2 }], 'https://example.com')
    const countries = params.getAll('shipping_address_collection[allowed_countries][]')

    expect(params.get('mode')).toBe('payment')
    expect(params.get('line_items[0][price_data][unit_amount]')).toBe('4200')
    expect(params.get('line_items[0][price_data][currency]')).toBe('usd')
    expect(params.get('line_items[0][quantity]')).toBe('2')
    expect(countries).toContain('US')
    expect(countries).toContain('DE')
    expect(countries).not.toContain('CA')
    expect(countries).not.toContain('AU')
    expect(params.get('success_url')).toContain('https://example.com')
  })
})
