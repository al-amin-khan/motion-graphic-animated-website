import { buildOrderEmail } from '../../../src/lib/email'
import {
  normalizeAddress,
  orderKey,
  parseOrder,
  serializeOrder,
  type OrderAddress,
  type OrderRecord,
  type OrderStore,
} from '../../../src/lib/orders'
import { verifyStripeSignature } from '../../../src/lib/stripe-webhook'
import type { Env } from '../../env'
import { json } from '../../json'

const ORDER_TTL = 90 * 24 * 60 * 60

type StripeShippingDetails = { name?: string; address?: OrderAddress }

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
      collected_information?: { shipping_details?: StripeShippingDetails }
      shipping_details?: StripeShippingDetails
    }
  }
}

function save(store: OrderStore, order: OrderRecord): Promise<void> {
  return store.put(orderKey(order.id), serializeOrder(order), { expirationTtl: ORDER_TTL })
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

  const store = env.HAPI_ORDERS
  if (!store) return json({ received: true })

  const session = event.data?.object
  const paidEvent =
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  const failedEvent = event.type === 'checkout.session.async_payment_failed'
  if (!session?.id || (!paidEvent && !failedEvent)) return json({ received: true })

  const draft = parseOrder(await store.get(orderKey(session.id)))
  if (!draft) return json({ error: 'Order not found' }, 404)

  if (failedEvent) {
    await save(store, { ...draft, paymentStatus: 'failed', eventId: event.id })
    return json({ received: true })
  }

  if (session.payment_status !== 'paid') return json({ received: true })
  if (draft.emailStatus === 'sent') return json({ received: true })

  const shipping = session.collected_information?.shipping_details ?? session.shipping_details
  const order: OrderRecord = {
    ...draft,
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total ?? draft.amountTotal,
    currency: session.currency ?? draft.currency,
    email: session.customer_details?.email,
    address: shipping
      ? normalizeAddress({ ...(shipping.address ?? {}), name: shipping.name })
      : undefined,
    eventId: event.id,
    emailStatus: 'pending',
  }

  if (!env.RESEND_API_KEY || !env.ORDER_FROM_EMAIL || !order.email) {
    await save(store, { ...order, emailStatus: 'not_configured' })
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
        reply_to: env.ORDER_FROM_EMAIL,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
    })
    if (!response.ok) throw new Error('email provider rejected the message')
    emailId = ((await response.json()) as { id: string }).id
  } catch {
    await save(store, { ...order, emailStatus: 'failed' })
    return json({ error: 'Could not send order email' }, 500)
  }

  await save(store, { ...order, emailStatus: 'sent', emailId })
  return json({ received: true })
}
