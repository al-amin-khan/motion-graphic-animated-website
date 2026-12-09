import { sessionCookie, sha256Hex, verifyPassword } from '../../../src/lib/auth'
import type { Env } from '../../env'
import { json } from '../../json'

const MAX_ATTEMPTS = 5
const WINDOW_SECONDS = 15 * 60
const SESSION_SECONDS = 24 * 60 * 60

function tokenFromBytes(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export async function onRequestPost({
  request,
  env,
}: {
  request: Request
  env: Env
}): Promise<Response> {
  if (!env.ADMIN_PASSWORD_HASH || !env.HAPI_ORDERS) {
    return json({ error: 'Admin login is not configured' }, 503)
  }

  const url = new URL(request.url)
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'Forbidden' }, 403)

  let body: unknown
  try {
    const text = await request.text()
    if (text.length > 4096) return json({ error: 'Request too large' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Invalid request' }, 400)
  }

  const password = (body as { password?: unknown } | null)?.password
  if (typeof password !== 'string') return json({ error: 'Invalid credentials' }, 401)

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  const attemptKey = `login:attempts:${await sha256Hex(ip)}`
  const attempts = Number((await env.HAPI_ORDERS.get(attemptKey)) ?? '0')
  if (attempts >= MAX_ATTEMPTS) return json({ error: 'Too many attempts' }, 429)

  if (!(await verifyPassword(password, env.ADMIN_PASSWORD_HASH))) {
    await env.HAPI_ORDERS.put(attemptKey, String(attempts + 1), {
      expirationTtl: WINDOW_SECONDS,
    })
    return json({ error: 'Invalid credentials' }, 401)
  }

  await env.HAPI_ORDERS.delete(attemptKey)
  const token = tokenFromBytes(crypto.getRandomValues(new Uint8Array(32)))
  const session = {
    fingerprint: await sha256Hex(env.ADMIN_PASSWORD_HASH),
    expiresAt: Date.now() + SESSION_SECONDS * 1000,
  }
  await env.HAPI_ORDERS.put(`session:${await sha256Hex(token)}`, JSON.stringify(session), {
    expirationTtl: SESSION_SECONDS,
  })

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'Set-Cookie': sessionCookie(token, url.protocol === 'https:'),
    },
  })
}
