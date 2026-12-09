import type { OrderStore } from '../src/lib/orders'

/** All bindings are optional at runtime so handlers can report honest unconfigured states. */
export type Env = {
  STRIPE_SECRET_KEY?: string
  STRIPE_WEBHOOK_SECRET?: string
  ADMIN_PASSWORD_HASH?: string
  RESEND_API_KEY?: string
  ORDER_FROM_EMAIL?: string
  HAPI_ORDERS?: OrderStore
}
