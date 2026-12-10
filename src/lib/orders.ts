import { VARIANTS } from '../data/site'
import type { CartLine } from './cart'

export type OrderStore = {
  get(key: string): Promise<string | null>
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>
  list(options?: { prefix?: string; cursor?: string }): Promise<{
    keys: Array<{ name: string }>
    list_complete?: boolean
    cursor?: string
  }>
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
  pending: number
}

const EMAIL_STATUSES = new Set<OrderRecord['emailStatus']>([
  'pending',
  'sent',
  'failed',
  'not_configured',
])

export function orderKey(id: string): string {
  return `order:${id}`
}

export function serializeOrder(order: OrderRecord): string {
  return JSON.stringify(order)
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const { key, qty } = value as Record<string, unknown>
  return (
    typeof key === 'string' &&
    VARIANTS.some((variant) => variant.key === key) &&
    typeof qty === 'number' &&
    Number.isInteger(qty) &&
    qty >= 1 &&
    qty <= 9
  )
}

/**
 * Stripe sends `null` for address parts the buyer left blank, so reduce an address to its
 * real, non-blank strings. Records written before this normalisation still contain nulls.
 */
export function normalizeAddress(address: Record<string, unknown>): OrderAddress {
  const normalized: OrderAddress = {}
  for (const [key, value] of Object.entries(address)) {
    if (typeof value === 'string' && value.trim() !== '') normalized[key] = value
  }
  return normalized
}

/** Parses a stored record defensively: one malformed row must not break the order list. */
export function parseOrder(raw: string | null): OrderRecord | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<OrderRecord> | null
    if (typeof parsed !== 'object' || parsed === null) return null
    if (typeof parsed.id !== 'string' || parsed.id.length === 0) return null
    if (typeof parsed.createdAt !== 'string' || Number.isNaN(Date.parse(parsed.createdAt))) {
      return null
    }
    if (!Array.isArray(parsed.lines) || parsed.lines.length === 0) return null
    if (!parsed.lines.every(isCartLine)) return null
    if (
      typeof parsed.amountTotal !== 'number' ||
      !Number.isFinite(parsed.amountTotal) ||
      parsed.amountTotal < 0
    ) {
      return null
    }
    if (typeof parsed.currency !== 'string' || !/^[a-z]{3}$/i.test(parsed.currency)) return null
    if (typeof parsed.paymentStatus !== 'string' || parsed.paymentStatus.length === 0) return null
    if (!EMAIL_STATUSES.has(parsed.emailStatus as OrderRecord['emailStatus'])) return null
    if (parsed.email !== undefined && typeof parsed.email !== 'string') return null
    if (parsed.address !== undefined) {
      if (typeof parsed.address !== 'object' || parsed.address === null) return null
      return {
        ...(parsed as OrderRecord),
        address: normalizeAddress(parsed.address as Record<string, unknown>),
      }
    }
    return parsed as OrderRecord
  } catch {
    return null
  }
}

/** Revenue figures only count paid sessions; drafts are reported separately. */
export function summarizeOrders(orders: OrderRecord[]): OrderSummary {
  const paid = orders.filter((order) => order.paymentStatus === 'paid')
  const revenue = paid.reduce((total, order) => total + order.amountTotal, 0)
  const lastOrder = paid.reduce<string | null>(
    (latest, order) => (!latest || order.createdAt > latest ? order.createdAt : latest),
    null,
  )
  return {
    count: paid.length,
    revenue,
    average: paid.length ? Math.round(revenue / paid.length) : 0,
    lastOrder,
    pending: orders.length - paid.length,
  }
}
