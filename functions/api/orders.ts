import { sessionTokenFromCookie, sha256Hex } from '../../src/lib/auth'
import { parseOrder, type OrderRecord } from '../../src/lib/orders'
import type { Env } from '../env'
import { json } from '../json'

export async function onRequestGet({
  request,
  env,
}: {
  request: Request
  env: Env
}): Promise<Response> {
  if (!env.HAPI_ORDERS) return json({ error: 'Orders storage is not configured' }, 503)

  const token = sessionTokenFromCookie(request.headers.get('Cookie'))
  if (!token) return json({ error: 'Unauthorized' }, 401)

  const raw = await env.HAPI_ORDERS.get(`session:${await sha256Hex(token)}`)
  if (!raw) return json({ error: 'Unauthorized' }, 401)

  let session: { fingerprint?: string; expiresAt?: number }
  try {
    session = JSON.parse(raw) as typeof session
  } catch {
    return json({ error: 'Unauthorized' }, 401)
  }

  if (
    !env.ADMIN_PASSWORD_HASH ||
    session.fingerprint !== (await sha256Hex(env.ADMIN_PASSWORD_HASH)) ||
    !session.expiresAt ||
    session.expiresAt < Date.now()
  ) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const keys = await env.HAPI_ORDERS.list({ prefix: 'order:' })
  const orders = (await Promise.all(keys.keys.map((key) => env.HAPI_ORDERS.get(key.name))))
    .map(parseOrder)
    .filter((order): order is OrderRecord => order !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return json({ orders })
}
