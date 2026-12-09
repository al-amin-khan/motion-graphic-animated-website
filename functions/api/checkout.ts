import { PRICE } from '../../src/data/site'
import { buildCheckoutParams, parseCart } from '../../src/lib/checkout'
import { orderKey, serializeOrder, type OrderRecord } from '../../src/lib/orders'
import type { Env } from '../env'
import { json } from '../json'

const ORDER_TTL = 90 * 24 * 60 * 60

export async function onRequestPost({
  request,
  env,
}: {
  request: Request
  env: Env
}): Promise<Response> {
  if (!env.STRIPE_SECRET_KEY) return json({ error: 'Checkout is not configured' }, 503)

  let body: unknown
  try {
    const text = await request.text()
    if (text.length > 4096) return json({ error: 'Request too large' }, 413)
    body = JSON.parse(text)
  } catch {
    return json({ error: 'Invalid request' }, 400)
  }

  const lines = parseCart((body as { lines?: unknown } | null)?.lines)
  if (!lines) return json({ error: 'Invalid cart' }, 422)

  const origin = new URL(request.url).origin
  const params = buildCheckoutParams(lines, origin)

  let session: { id: string; url: string }
  try {
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'hapi-store/1.0',
      },
      body: params,
    })
    if (!response.ok) return json({ error: 'Payment provider unavailable' }, 502)
    session = (await response.json()) as { id: string; url: string }
  } catch {
    return json({ error: 'Payment provider unavailable' }, 502)
  }

  const order: OrderRecord = {
    id: session.id,
    createdAt: new Date().toISOString(),
    lines,
    amountTotal: PRICE * 100 * lines.reduce((total, line) => total + line.qty, 0),
    currency: 'usd',
    paymentStatus: 'pending',
    emailStatus: 'pending',
  }
  await env.HAPI_ORDERS.put(orderKey(session.id), serializeOrder(order), {
    expirationTtl: ORDER_TTL,
  })

  return json({ url: session.url })
}
