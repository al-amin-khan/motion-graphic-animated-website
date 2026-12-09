import { isPasswordHashConfigured, sessionTokenFromCookie, sha256Hex } from '../../src/lib/auth'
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
  const store = env.HAPI_ORDERS
  if (!store) return json({ error: 'Orders storage is not configured' }, 503)

  const token = sessionTokenFromCookie(request.headers.get('Cookie'))
  if (!token) return json({ error: 'Unauthorized' }, 401)

  const raw = await store.get(`session:${await sha256Hex(token)}`)
  if (!raw) return json({ error: 'Unauthorized' }, 401)

  let session: { fingerprint?: string; expiresAt?: number }
  try {
    session = JSON.parse(raw) as typeof session
  } catch {
    return json({ error: 'Unauthorized' }, 401)
  }

  const adminHash = env.ADMIN_PASSWORD_HASH
  if (
    !adminHash ||
    !isPasswordHashConfigured(adminHash) ||
    session.fingerprint !== (await sha256Hex(adminHash)) ||
    !session.expiresAt ||
    session.expiresAt < Date.now()
  ) {
    return json({ error: 'Unauthorized' }, 401)
  }

  // KV lists at most 1000 keys per page; follow the cursor so older orders never vanish.
  const names: string[] = []
  const seenCursors = new Set<string>()
  let cursor: string | undefined
  do {
    const page = await store.list({ prefix: 'order:', cursor })
    for (const key of page.keys) names.push(key.name)
    const next = page.list_complete === false ? page.cursor : undefined
    if (!next || seenCursors.has(next)) break
    seenCursors.add(next)
    cursor = next
  } while (cursor)

  const orders = (await Promise.all(names.map((name) => store.get(name))))
    .map(parseOrder)
    .filter((order): order is OrderRecord => order !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return json({ orders })
}
