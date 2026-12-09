import { pbkdf2Sync } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { onRequestPost as login } from '../../functions/api/admin/login'
import { onRequestPost as logout } from '../../functions/api/admin/logout'
import { onRequestGet as orders } from '../../functions/api/orders'
import type { Env } from '../../functions/env'
import { sha256Hex } from '../lib/auth'
import { serializeOrder, type OrderRecord } from '../lib/orders'

const salt = 'c2FsdA=='
const hash = pbkdf2Sync('secret', Buffer.from(salt, 'base64'), 10000, 32, 'sha256').toString(
  'base64',
)
const passwordHash = `pbkdf2$10000$${salt}$${hash}`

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
    ADMIN_PASSWORD_HASH: passwordHash,
    RESEND_API_KEY: 're_test',
    ORDER_FROM_EMAIL: 'HAPI <orders@example.com>',
    HAPI_ORDERS: store,
    ...overrides,
  }
}

function loginRequest(password: string, origin = 'https://example.com') {
  return new Request('https://example.com/api/admin/login', {
    method: 'POST',
    headers: { Origin: origin, 'CF-Connecting-IP': '1.2.3.4' },
    body: JSON.stringify({ password }),
  })
}

const ORDER: OrderRecord = {
  id: 'cs_a',
  createdAt: '2026-12-09T10:00:00.000Z',
  lines: [{ key: 'mint', qty: 1 }],
  amountTotal: 4200,
  currency: 'usd',
  paymentStatus: 'paid',
  emailStatus: 'sent',
}

async function validSession(store: ReturnType<typeof fakeStore>) {
  const token = 'a'.repeat(64)
  await store.put(
    `session:${await sha256Hex(token)}`,
    JSON.stringify({ fingerprint: await sha256Hex(passwordHash), expiresAt: Date.now() + 60000 }),
  )
  return `hapi_admin=${token}`
}

describe('admin login', () => {
  it('sets a hardened cookie and stores a session hash', async () => {
    const store = fakeStore()
    const response = await login({ request: loginRequest('secret'), env: env(store) })

    expect(response.status).toBe(200)
    const cookie = response.headers.get('Set-Cookie') ?? ''
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Strict')
    expect([...store.data.keys()].some((key) => key.startsWith('session:'))).toBe(true)
  })

  it('returns a generic 401 for a wrong password', async () => {
    const response = await login({ request: loginRequest('wrong'), env: env(fakeStore()) })
    expect(response.status).toBe(401)
    expect(await response.text()).not.toContain('password')
  })

  it('rate limits after five attempts', async () => {
    const store = fakeStore()
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await login({ request: loginRequest('wrong'), env: env(store) })
      expect(response.status).toBe(401)
    }
    const response = await login({ request: loginRequest('wrong'), env: env(store) })
    expect(response.status).toBe(429)
  })

  it('rejects a foreign Origin', async () => {
    const response = await login({
      request: loginRequest('secret', 'https://evil.example'),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(403)
  })

  it('returns 503 when login is not configured', async () => {
    const response = await login({
      request: loginRequest('secret'),
      env: env(fakeStore(), { ADMIN_PASSWORD_HASH: '' }),
    })
    expect(response.status).toBe(503)
  })

  it('clears the session on logout', async () => {
    const store = fakeStore()
    const cookie = await validSession(store)
    const response = await logout({
      request: new Request('https://example.com/api/admin/logout', {
        method: 'POST',
        headers: { Cookie: cookie },
      }),
      env: env(store),
    })
    expect(response.status).toBe(200)
    expect([...store.data.keys()].some((key) => key.startsWith('session:'))).toBe(false)
  })
})

describe('orders endpoint', () => {
  it('requires a valid session before listing orders', async () => {
    const store = fakeStore({ 'order:cs_a': serializeOrder(ORDER) })
    const response = await orders({
      request: new Request('https://example.com/api/orders'),
      env: env(store),
    })
    expect(response.status).toBe(401)
    expect(store.list).not.toHaveBeenCalled()
  })

  it('returns orders newest first for a valid session', async () => {
    const store = fakeStore({
      'order:cs_a': serializeOrder(ORDER),
      'order:cs_b': serializeOrder({ ...ORDER, id: 'cs_b', createdAt: '2026-12-10T10:00:00.000Z' }),
    })
    const cookie = await validSession(store)
    const response = await orders({
      request: new Request('https://example.com/api/orders', { headers: { Cookie: cookie } }),
      env: env(store),
    })

    expect(response.status).toBe(200)
    const body = (await response.json()) as { orders: OrderRecord[] }
    expect(body.orders.map((order) => order.id)).toEqual(['cs_b', 'cs_a'])
  })

  it('reports missing KV configuration', async () => {
    const response = await orders({
      request: new Request('https://example.com/api/orders'),
      env: { ...env(fakeStore()), HAPI_ORDERS: undefined as unknown as Env['HAPI_ORDERS'] },
    })
    expect(response.status).toBe(503)
  })
})
