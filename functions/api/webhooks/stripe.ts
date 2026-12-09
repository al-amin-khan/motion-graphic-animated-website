import { buildOrderEmail } from '../../../src/lib/email'
import {
  orderKey,
  parseOrder,
  serializeOrder,
  type OrderAddress,
  type OrderRecord,
} from '../../../src/lib/orders'
import { verifyStripeSignature } from '../../../src/lib/stripe-webhook'
import type { Env } from '../../env'
import { json } from '../../json'

const ORDER_TTL = 90 * 24 * 60 * 60

type StripeEvent = {
  id?: string
  type?: string
  data?: {
    object?: {
      id?: string
      payment_status?: string
      amount_total?: number
      currency?: string
      customer_details?: { email?: string }
      shipping_details?: { address?: OrderAddress }
    }
  }
}

function save(env: Env, order: OrderRecord): Promise<void> {
  return env.HAPI_ORDERS.put(orderKey(order.id), serializeOrder(order), {
    expirationTtl: ORDER_TTL,
  })
}

export async function onRequestPost({
  request,
  env,
}: {
  request: Request
  env: Env
}): Promise<Response> {
  const payload = await request.text()
  const signature = request.headers.get('Stripe-Signature') ?? ''
  if (
    !env.STRIPE_WEBHOOK_SECRET ||
    !(await verifyStripeSignature(payload, signature, env.STRIPE_WEBHOOK_SECRET))
  ) {
    return json({ error: 'Invalid signature' }, 400)
  }

  let event: StripeEvent
  try {
    event = JSON.parse(payload) as StripeEvent
  } catch {
    return json({ error: 'Invalid payload' }, 400)
  }

  const session = event.data?.object
  if (event.type !== 'checkout.session.completed' || !session?.id) return json({ received: true })
  if (session.payment_status !== 'paid') return json({ received: true })

  const draft = parseOrder(await env.HAPI_ORDERS.get(orderKey(session.id)))
  if (!draft) return json({ error: 'Order not found' }, 404)
  if (draft.emailStatus === 'sent') return json({ received: true })

  const order: OrderRecord = {
    ...draft,
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total ?? draft.amountTotal,
    currency: session.currency ?? draft.currency,
    email: session.customer_details?.email,
    address: session.shipping_details?.address,
    eventId: event.id,
    emailStatus: 'pending',
  }

  if (!env.RESEND_API_KEY || !order.email) {
    await save(env, { ...order, emailStatus: 'not_configured' })
    return json({ received: true })
  }

  const email = buildOrderEmail(order)
  let emailId: string
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `hapi-order/${order.id}`,
        'User-Agent': 'hapi-store/1.0',
      },
      body: JSON.stringify({
        from: env.ORDER_FROM_EMAIL,
        to: [order.email],
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
    })
    if (!response.ok) throw new Error('email provider rejected the message')
    emailId = ((await response.json()) as { id: string }).id
  } catch {
    await save(env, { ...order, emailStatus: 'failed' })
    return json({ error: 'Could not send order email' }, 500)
  }

  await save(env, { ...order, emailStatus: 'sent', emailId })
  return json({ received: true })
}
