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
    ADMIN_PASSWORD_HASH: passwordHash,
    RESEND_API_KEY: 're_test',
    ORDER_FROM_EMAIL: 'HAPI <orders@example.com>',
    HAPI_ORDERS: store,
    ...overrides,
  }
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

function loginRequest(
  password: string,
  origin = 'https://example.com',
  body = JSON.stringify({ password }),
) {
  return new Request('https://example.com/api/admin/login', {
    method: 'POST',
    headers: {
      Origin: origin,
      'CF-Connecting-IP': '1.2.3.4',
      'Content-Type': 'application/json',
    },
    body,
  })
}

describe('admin login', () => {
  it('sets a hardened cookie and stores a session hash with a 24-hour TTL', async () => {
    const store = fakeStore()
    const response = await login({ request: loginRequest('secret'), env: env(store) })

    expect(response.status).toBe(200)
    const cookie = response.headers.get('Set-Cookie') ?? ''
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Strict')
    const sessionKey = [...store.data.keys()].find((key) => key.startsWith('session:'))
    expect(sessionKey).toBeDefined()
    expect(store.puts.find((call) => call.key === sessionKey)?.options?.expirationTtl).toBe(
      24 * 60 * 60,
    )
  })

  it('returns a generic 401 for a wrong password and counts the attempt', async () => {
    const store = fakeStore()
    const response = await login({ request: loginRequest('wrong'), env: env(store) })
    expect(response.status).toBe(401)
    expect(await response.text()).not.toContain('password')
    const attempt = store.puts.find((call) => call.key.startsWith('login:attempts:'))
    expect(attempt?.options?.expirationTtl).toBe(15 * 60)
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

  it('returns 503 for a malformed password hash', async () => {
    const response = await login({
      request: loginRequest('secret'),
      env: env(fakeStore(), { ADMIN_PASSWORD_HASH: 'pbkdf2$310000$YOUR_BASE64_SALT$YOUR_HASH' }),
    })
    expect(response.status).toBe(503)
  })

  it('rejects an oversized login body before hashing', async () => {
    const response = await login({
      request: loginRequest(
        'secret',
        'https://example.com',
        JSON.stringify({ password: 'secret', padding: 'x'.repeat(5000) }),
      ),
      env: env(fakeStore()),
    })
    expect(response.status).toBe(413)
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

  it('follows the KV list cursor so older orders are not dropped', async () => {
    const store = fakeStore({
      'order:cs_a': serializeOrder(ORDER),
      'order:cs_b': serializeOrder({ ...ORDER, id: 'cs_b' }),
    })
    const cookie = await validSession(store)
    store.list.mockImplementation(async (options?: { prefix?: string; cursor?: string }) => {
      if (options?.cursor === 'page-2') {
        return { keys: [{ name: 'order:cs_b' }], list_complete: true }
      }
      return { keys: [{ name: 'order:cs_a' }], list_complete: false, cursor: 'page-2' }
    })

    const response = await orders({
      request: new Request('https://example.com/api/orders', { headers: { Cookie: cookie } }),
      env: env(store),
    })

    expect(response.status).toBe(200)
    const body = (await response.json()) as { orders: OrderRecord[] }
    expect(body.orders.map((order) => order.id).sort()).toEqual(['cs_a', 'cs_b'])
    expect(store.list).toHaveBeenCalledTimes(2)
  })

  it('skips a malformed stored record instead of failing the list', async () => {
    const store = fakeStore({
      'order:cs_a': serializeOrder(ORDER),
      'order:bad': JSON.stringify({ id: 'bad', lines: [{ key: 'mint', qty: 1 }] }),
    })
    const cookie = await validSession(store)
    const response = await orders({
      request: new Request('https://example.com/api/orders', { headers: { Cookie: cookie } }),
      env: env(store),
    })

    expect(response.status).toBe(200)
    const body = (await response.json()) as { orders: OrderRecord[] }
    expect(body.orders.map((order) => order.id)).toEqual(['cs_a'])
  })

  it('reports missing KV configuration', async () => {
    const response = await orders({
      request: new Request('https://example.com/api/orders'),
      env: env(fakeStore(), { HAPI_ORDERS: undefined }),
    })
    expect(response.status).toBe(503)
  })
})
