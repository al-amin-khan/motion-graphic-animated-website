import { describe, expect, it } from 'vitest'
import type { OrderRecord } from '../lib/orders'
import { orderKey, parseOrder, serializeOrder, summarizeOrders } from '../lib/orders'

const ORDER: OrderRecord = {
  id: 'cs_test_1',
  createdAt: '2026-12-09T10:00:00.000Z',
  lines: [{ key: 'mint', qty: 2 }],
  amountTotal: 8400,
  currency: 'usd',
  paymentStatus: 'paid',
  emailStatus: 'sent',
}

describe('orders', () => {
  it('round-trips an order record', () => {
    expect(orderKey(ORDER.id)).toBe('order:cs_test_1')
    expect(parseOrder(serializeOrder(ORDER))).toEqual(ORDER)
  })

  it('summarizes paid orders and reports unpaid drafts separately', () => {
    const summary = summarizeOrders([
      ORDER,
      { ...ORDER, id: 'cs_test_2', createdAt: '2026-12-08T10:00:00.000Z', amountTotal: 4200 },
      { ...ORDER, id: 'cs_test_3', paymentStatus: 'pending', amountTotal: 4200 },
    ])
    expect(summary).toEqual({
      count: 2,
      revenue: 12600,
      average: 6300,
      lastOrder: '2026-12-09T10:00:00.000Z',
      pending: 1,
    })
  })

  it('returns a zero summary for no orders', () => {
    expect(summarizeOrders([])).toEqual({
      count: 0,
      revenue: 0,
      average: 0,
      lastOrder: null,
      pending: 0,
    })
  })

  it('keeps an order whose address parts are null', () => {
    const parsed = parseOrder(
      JSON.stringify({
        ...ORDER,
        address: {
          name: 'Marta Beispiel',
          line1: 'Torstraße 12',
          line2: null,
          city: 'Berlin',
          country: 'DE',
        },
      }),
    )
    expect(parsed?.address).toEqual({
      name: 'Marta Beispiel',
      line1: 'Torstraße 12',
      city: 'Berlin',
      country: 'DE',
    })
  })

  it('rejects malformed stored records', () => {
    expect(parseOrder(null)).toBeNull()
    expect(parseOrder('not json')).toBeNull()
    expect(parseOrder(JSON.stringify({ id: 'bad' }))).toBeNull()
    expect(parseOrder(JSON.stringify({ ...ORDER, createdAt: 'not-a-date' }))).toBeNull()
    expect(parseOrder(JSON.stringify({ ...ORDER, amountTotal: 'free' }))).toBeNull()
    expect(parseOrder(JSON.stringify({ ...ORDER, emailStatus: 'unknown' }))).toBeNull()
    expect(parseOrder(JSON.stringify({ ...ORDER, lines: [{ key: 'nope', qty: 1 }] }))).toBeNull()
  })
})
