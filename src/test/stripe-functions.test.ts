import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onRequestPost as checkout } from '../../functions/api/checkout'
import { onRequestPost as webhook } from '../../functions/api/webhooks/stripe'
import type { Env } from '../../functions/env'
import { orderKey, parseOrder, serializeOrder, type OrderRecord } from '../lib/orders'

type PutCall = { key: string; value: string; options?: { expirationTtl?: number } }

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const puts: PutCall[] = []
  return {
    data,
    puts,
    get: vi.fn(async (key: string) => data.get(key) ?? null),
    put: vi.fn(async (key: string, value: string, options?: { expirationTtl?: number }) => {
      data.set(key, value)
      puts.push({ key, value, options })
    }),
    list: vi.fn(async (options?: { prefix?: string }) => ({
      keys: [...data.keys()]
        .filter((key) => !options?.prefix || key.startsWith(options.prefix))
        .map((name) => ({ name })),
      list_complete: true,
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
    ADMIN_PASSWORD_HASH: 'pbkdf2$100000$c2FsdA==$aGFzaA==',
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

const SHIPPING = {
  name: 'Ada Lovelace',
  address: { line1: '1 Main St', city: 'Berlin', country: 'DE' },
}

function checkoutRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://example.com/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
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

function event(type: string, session: Record<string, unknown>, id = 'evt_1'): string {
  return JSON.stringify({ id, type, data: { object: { id: 'cs_test_1', ...session } } })
}

const EVENT = event('checkout.session.completed', {
  payment_status: 'paid',
  amount_total: 8400,
  currency: 'usd',
  customer_details: { email: 'buyer@example.com' },
  collected_information: { shipping_details: SHIPPING },
})

const LEGACY_EVENT = event('checkout.session.completed', {
  payment_status: 'paid',
  amount_total: 8400,
  currency: 'usd',
  customer_details: { email: 'buyer@example.com' },
  shipping_details: SHIPPING,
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

  it('creates a session and stores an order draft with a 90-day TTL', async () => {
    const store = fakeStore()
    const response = await checkout({
      request: checkoutRequest({ lines: DRAFT.lines }),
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
    expect(
      store.puts.find((call) => call.key === orderKey('cs_test_1'))?.options?.expirationTtl,
    ).toBe(90 * 24 * 60 * 60)
  })

  it('returns 503 without a Stripe key and never calls Stripe', async () => {
    const response = await checkout({
      request: checkoutRequest({ lines: DRAFT.lines }),
      env: env(fakeStore(), { STRIPE_SECRET_KEY: '' }),
    })
    expect(response.status).toBe(503)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('returns 503 without an orders binding and never creates a session', async () => {
    const response = await checkout({
      request: checkoutRequest({ lines: DRAFT.lines }),
      env: env(fakeStore(), { HAPI_ORDERS: undefined }),
    })
    expect(response.status).toBe(503)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects an invalid cart with 422', async () => {
    const response = await checkout({
      request: checkoutRequest({ lines: [{ key: 'unknown', qty: 1 }] }),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(422)
  })

  it('rejects a non-JSON content type', async () => {
    const response = await checkout({
      request: new Request('https://example.com/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ lines: DRAFT.lines }),
      }),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(415)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects an oversized body without creating a session', async () => {
    const response = await checkout({
      request: new Request('https://example.com/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lines: DRAFT.lines, padding: 'x'.repeat(5000) }),
      }),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(413)
    expect(fetch).not.toHaveBeenCalled()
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

  it('sends the buyer email with the current shipping shape', async () => {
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
      address: { name: 'Ada Lovelace', line1: '1 Main St', city: 'Berlin', country: 'DE' },
    })
    expect(fetch).toHaveBeenCalledTimes(1)

    const body = JSON.parse(
      (vi.mocked(fetch).mock.calls[0]?.[1]?.body as string | undefined) ?? '{}',
    ) as { reply_to?: string; html?: string; from?: string }
    expect(body.reply_to).toBe('HAPI <orders@example.com>')
    expect(body.from).toBe('HAPI <orders@example.com>')
    expect(body.html).toContain('Ada Lovelace')
    expect(body.html).toContain('1 Main St')
  })

  it('drops blank address parts instead of hiding the order', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    const payload = event('checkout.session.completed', {
      payment_status: 'paid',
      amount_total: 8400,
      currency: 'usd',
      customer_details: { email: 'buyer@example.com' },
      collected_information: {
        shipping_details: {
          name: 'Ada Lovelace',
          address: { line1: '1 Main St', line2: null, city: 'Berlin', country: 'DE' },
        },
      },
    })

    const response = await webhook({
      request: webhookRequest(payload, signed(payload)),
      env: env(store),
    })

    expect(response.status).toBe(200)
    const stored = store.data.get(orderKey('cs_test_1'))
    expect(stored).not.toContain('null')
    expect(parseOrder(stored ?? null)?.address).toEqual({
      line1: '1 Main St',
      city: 'Berlin',
      country: 'DE',
      name: 'Ada Lovelace',
    })
  })

  it('accepts the legacy top-level shipping_details shape', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    await webhook({ request: webhookRequest(LEGACY_EVENT, signed(LEGACY_EVENT)), env: env(store) })
    expect(parseOrder(store.data.get(orderKey('cs_test_1')) ?? null)?.address?.line1).toBe(
      '1 Main St',
    )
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

  it('acknowledges a verified event without an orders binding', async () => {
    const response = await webhook({
      request: webhookRequest(EVENT, signed(EVENT)),
      env: env(fakeStore(), { HAPI_ORDERS: undefined }),
    })
    expect(response.status).toBe(200)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('fulfils async payment success', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    const asyncEvent = event('checkout.session.async_payment_succeeded', {
      payment_status: 'paid',
      amount_total: 8400,
      currency: 'usd',
      customer_details: { email: 'buyer@example.com' },
      collected_information: { shipping_details: SHIPPING },
    })
    const response = await webhook({
      request: webhookRequest(asyncEvent, signed(asyncEvent)),
      env: env(store),
    })

    expect(response.status).toBe(200)
    expect(parseOrder(store.data.get(orderKey('cs_test_1')) ?? null)).toMatchObject({
      paymentStatus: 'paid',
      emailStatus: 'sent',
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('marks an async payment failure without emailing', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    const failedEvent = event('checkout.session.async_payment_failed', {
      payment_status: 'unpaid',
    })
    const response = await webhook({
      request: webhookRequest(failedEvent, signed(failedEvent)),
      env: env(store),
    })

    expect(response.status).toBe(200)
    expect(parseOrder(store.data.get(orderKey('cs_test_1')) ?? null)?.paymentStatus).toBe('failed')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('stores the order with a 90-day TTL', async () => {
    const store = fakeStore({ [orderKey('cs_test_1')]: serializeOrder(DRAFT) })
    await webhook({ request: webhookRequest(EVENT, signed(EVENT)), env: env(store) })
    expect(
      store.puts.find((call) => call.key === orderKey('cs_test_1'))?.options?.expirationTtl,
    ).toBe(90 * 24 * 60 * 60)
  })
})
