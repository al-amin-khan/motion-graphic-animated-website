import { PRICE, SHIPPING_COUNTRIES, VARIANTS, getVariant, type VariantKey } from '../data/site'
import type { CartLine } from './cart'

export function parseCart(input: unknown): CartLine[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 4) return null

  const lines: CartLine[] = []
  for (const item of input) {
    if (typeof item !== 'object' || item === null) return null
    const { key, qty } = item as Record<string, unknown>
    if (typeof key !== 'string' || !VARIANTS.some((variant) => variant.key === key)) return null
    if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > 9) return null
    lines.push({ key: key as VariantKey, qty })
  }

  if (new Set(lines.map((line) => line.key)).size !== lines.length) return null
  return lines
}

export function buildCheckoutParams(lines: CartLine[], origin: string): URLSearchParams {
  const params = new URLSearchParams()
  params.set('mode', 'payment')

  lines.forEach((line, index) => {
    const variant = getVariant(line.key)
    params.set(`line_items[${index}][price_data][currency]`, 'usd')
    params.set(`line_items[${index}][price_data][product_data][name]`, `HAPI 01 — ${variant.name}`)
    params.set(`line_items[${index}][price_data][unit_amount]`, String(PRICE * 100))
    params.set(`line_items[${index}][quantity]`, String(line.qty))
  })

  for (const country of SHIPPING_COUNTRIES) {
    params.append('shipping_address_collection[allowed_countries][]', country)
  }

  params.set('success_url', `${origin}/?checkout=success#buy`)
  params.set('cancel_url', `${origin}/?checkout=cancelled#buy`)
  return params
}
