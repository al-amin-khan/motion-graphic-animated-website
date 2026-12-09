import { describe, expect, it } from 'vitest'
import type { OrderRecord } from '../lib/orders'
import { buildOrderEmail, escapeHtml } from '../lib/email'

const ORDER: OrderRecord = {
  id: 'cs_test_1',
  createdAt: '2026-12-09T10:00:00.000Z',
  lines: [{ key: 'mint', qty: 2 }],
  amountTotal: 8400,
  currency: 'usd',
  paymentStatus: 'paid',
  email: 'buyer@example.com',
  address: {
    name: '<script>alert(1)</script>',
    line1: '1 Main St',
    city: 'Berlin',
    postal_code: '10115',
    country: 'DE',
  },
  emailStatus: 'pending',
}

describe('escapeHtml', () => {
  it('encodes dangerous characters', () => {
    expect(escapeHtml('<b>"&')).toBe('&lt;b&gt;&quot;&amp;')
  })
})

describe('buildOrderEmail', () => {
  it('escapes buyer data and includes the order details', () => {
    const email = buildOrderEmail(ORDER)

    expect(email.subject).toContain('cs_test_1')
    expect(email.html).not.toContain('<script>')
    expect(email.html).toContain('&lt;script&gt;')
    expect(email.html).toContain('Mint Condition')
    expect(email.html).toContain('Subtotal')
    expect(email.html).toContain('$84.00')
    expect(email.html).toContain('Berlin')
    expect(email.text).toContain('1 Main St')
  })
})
