import type { CartLine } from './cart'

export type OrderStore = {
  get(key: string): Promise<string | null>
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>
  list(options?: { prefix?: string }): Promise<{ keys: Array<{ name: string }> }>
  delete(key: string): Promise<void>
}

export type OrderAddress = Record<string, string | undefined>

export type OrderRecord = {
  id: string
  createdAt: string
  lines: CartLine[]
  amountTotal: number
  currency: string
  paymentStatus: string
  email?: string
  address?: OrderAddress
  emailStatus: 'pending' | 'sent' | 'failed' | 'not_configured'
  emailId?: string
  eventId?: string
}

export type OrderSummary = {
  count: number
  revenue: number
  average: number
  lastOrder: string | null
}

export function orderKey(id: string): string {
  return `order:${id}`
}

export function serializeOrder(order: OrderRecord): string {
  return JSON.stringify(order)
}

export function parseOrder(raw: string | null): OrderRecord | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<OrderRecord>
    if (typeof parsed.id !== 'string' || !Array.isArray(parsed.lines)) return null
    return parsed as OrderRecord
  } catch {
    return null
  }
}

export function summarizeOrders(orders: OrderRecord[]): OrderSummary {
  const count = orders.length
  const revenue = orders.reduce((total, order) => total + order.amountTotal, 0)
  const lastOrder = orders.reduce<string | null>(
    (latest, order) => (!latest || order.createdAt > latest ? order.createdAt : latest),
    null,
  )
  return { count, revenue, average: count ? Math.round(revenue / count) : 0, lastOrder }
}
