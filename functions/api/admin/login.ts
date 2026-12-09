import {
  isPasswordHashConfigured,
  sessionCookie,
  sha256Hex,
  verifyPassword,
} from '../../../src/lib/auth'
import type { Env } from '../../env'
import { json } from '../../json'

const MAX_ATTEMPTS = 5
const WINDOW_SECONDS = 15 * 60
const SESSION_SECONDS = 24 * 60 * 60
const MAX_BODY_BYTES = 4096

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
  const adminHash = env.ADMIN_PASSWORD_HASH
  const store = env.HAPI_ORDERS
  if (!adminHash || !isPasswordHashConfigured(adminHash) || !store) {
    return json({ error: 'Admin login is not configured' }, 503)
  }

  const url = new URL(request.url)
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'Forbidden' }, 403)

  if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) {
    return json({ error: 'Unsupported content type' }, 415)
  }

  // Reject oversized bodies before buffering them, then keep the post-read check as a backstop.
  const declaredLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return json({ error: 'Request too large' }, 413)
  }

  let body: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_BODY_BYTES) return json({ error: 'Request too large' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Invalid request' }, 400)
  }

  const password = (body as { password?: unknown } | null)?.password
  if (typeof password !== 'string') return json({ error: 'Invalid credentials' }, 401)

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  const attemptKey = `login:attempts:${await sha256Hex(ip)}`
  const attempts = Number((await store.get(attemptKey)) ?? '0')
  if (attempts >= MAX_ATTEMPTS) return json({ error: 'Too many attempts' }, 429)

  if (!(await verifyPassword(password, adminHash))) {
    await store.put(attemptKey, String(attempts + 1), {
      expirationTtl: WINDOW_SECONDS,
    })
    return json({ error: 'Invalid credentials' }, 401)
  }

  await store.delete(attemptKey)
  const token = tokenFromBytes(crypto.getRandomValues(new Uint8Array(32)))
  const session = {
    fingerprint: await sha256Hex(adminHash),
    expiresAt: Date.now() + SESSION_SECONDS * 1000,
  }
  await store.put(`session:${await sha256Hex(token)}`, JSON.stringify(session), {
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
