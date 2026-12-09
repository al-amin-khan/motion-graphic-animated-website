import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onRequestPost as checkout } from '../../functions/api/checkout'
import { onRequestPost as webhook } from '../../functions/api/webhooks/stripe'
import type { Env } from '../../functions/env'
import { orderKey, parseOrder, serializeOrder, type OrderRecord } from '../lib/orders'

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    get: vi.fn(async (key: string) => data.get(key) ?? null),
    put: vi.fn(async (key: string, value: string) => {
      data.set(key, value)
    }),
    list: vi.fn(async (options?: { prefix?: string }) => ({
      keys: [...data.keys()]
        .filter((key) => !options?.prefix || key.startsWith(options.prefix))
        .map((name) => ({ name })),
    })),
    delete: vi.fn(async (key: string) => {
      data.delete(key)
    }),
  }
}

function env(store: ReturnType<typeof fakeStore>, overrides: Partial<Env> = {}): Env {
  return {
    STRIPE_SECRET_KEY: 'sk_test_1',
    STRIPE_WEBHOOK_SECRET: 'whsec_test',
    ADMIN_PASSWORD_HASH: 'pbkdf2$310000$c2FsdA==$aGFzaA==',
    RESEND_API_KEY: 're_test',
    ORDER_FROM_EMAIL: 'HAPI <orders@example.com>',
    HAPI_ORDERS: store,
    ...overrides,
  }
}

const DRAFT: OrderRecord = {
  id: 'cs_test_1',
  createdAt: '2026-12-09T10:00:00.000Z',
  lines: [{ key: 'mint', qty: 2 }],
  amountTotal: 8400,
  currency: 'usd',
  paymentStatus: 'pending',
  emailStatus: 'pending',
}

function webhookRequest(payload: string, signature: string) {
  return new Request('https://example.com/api/webhooks/stripe', {
    method: 'POST',
    headers: { 'Stripe-Signature': signature },
    body: payload,
  })
}

function signed(payload: string) {
  const timestamp = Math.floor(Date.now() / 1000)
  const sig = createHmac('sha256', 'whsec_test').update(`${timestamp}.${payload}`).digest('hex')
  return `t=${timestamp},v1=${sig}`
}

const EVENT = JSON.stringify({
  id: 'evt_1',
  type: 'checkout.session.completed',
  data: {
    object: {
      id: 'cs_test_1',
      payment_status: 'paid',
      amount_total: 8400,
      currency: 'usd',
      customer_details: { email: 'buyer@example.com' },
      shipping_details: { address: { line1: '1 Main St', city: 'Berlin', country: 'DE' } },
    },
  },
})

describe('checkout function', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({ id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1' }),
      ),
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  it('creates a session and stores an order draft', async () => {
    const store = fakeStore()
    const response = await checkout({
      request: new Request('https://example.com/api/checkout', {
        method: 'POST',
        body: JSON.stringify({ lines: DRAFT.lines }),
      }),
      env: env(store),
    })

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ url: 'https://checkout.stripe.com/c/pay/cs_test_1' })
    expect(parseOrder(store.data.get(orderKey('cs_test_1')) ?? null)).toMatchObject({
      id: DRAFT.id,
      lines: DRAFT.lines,
      amountTotal: DRAFT.amountTotal,
      currency: DRAFT.currency,
      paymentStatus: DRAFT.paymentStatus,
      emailStatus: DRAFT.emailStatus,
    })
  })

  it('returns 503 without a Stripe key', async () => {
    const response = await checkout({
      request: new Request('https://example.com/api/checkout', {
        method: 'POST',
        body: JSON.stringify({ lines: DRAFT.lines }),
      }),
      env: env(fakeStore(), { STRIPE_SECRET_KEY: '' }),
    })
    expect(response.status).toBe(503)
  })

  it('rejects an invalid cart with 422', async () => {
    const response = await checkout({
      request: new Request('https://example.com/api/checkout', {
        method: 'POST',
        body: JSON.stringify({ lines: [{ key: 'unknown', qty: 1 }] }),
      }),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(422)
  })
})

describe('stripe webhook function', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: true, json: async () => ({ id: 're_msg_1' }) })),
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  it('rejects a bad signature', async () => {
    const response = await webhook({
      request: webhookRequest(EVENT, 't=1,v1=deadbeef'),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(400)
  })

  it('sends the buyer email and records it', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    const response = await webhook({
      request: webhookRequest(EVENT, signed(EVENT)),
      env: env(store),
    })

    expect(response.status).toBe(200)
    expect(parseOrder(store.data.get(orderKey('cs_test_1')) ?? null)).toMatchObject({
      email: 'buyer@example.com',
      emailStatus: 'sent',
      emailId: 're_msg_1',
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('is idempotent when the email was already sent', async () => {
    const store = fakeStore({
      [orderKey('cs_test_1')]: serializeOrder({
        ...DRAFT,
        emailStatus: 'sent',
        emailId: 're_msg_1',
      }),
    })
    await webhook({ request: webhookRequest(EVENT, signed(EVENT)), env: env(store) })
    expect(fetch).not.toHaveBeenCalled()
  })

  it('records not_configured when Resend has no key', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    const response = await webhook({
      request: webhookRequest(EVENT, signed(EVENT)),
      env: env(store, { RESEND_API_KEY: '' }),
    })

    expect(response.status).toBe(200)
    expect(parseOrder(store.data.get(orderKey('cs_test_1')) ?? null)?.emailStatus).toBe(
      'not_configured',
    )
  })
})
