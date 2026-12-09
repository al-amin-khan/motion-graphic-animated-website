import { PRICE, getVariant } from '../data/site'
import type { OrderAddress, OrderRecord } from './orders'

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function formatAddress(address: OrderAddress): string {
  return [
    address.name,
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postal_code,
    address.country,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(', ')
}

function money(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100)
}

export function buildOrderEmail(order: OrderRecord): {
  subject: string
  html: string
  text: string
} {
  const rows = order.lines
    .map((line) => {
      const name = escapeHtml(getVariant(line.key).name)
      const unit = money(PRICE * 100, order.currency)
      const lineTotal = money(PRICE * 100 * line.qty, order.currency)
      return `<tr><td>${name}</td><td>${line.qty}</td><td>${unit}</td><td>${lineTotal}</td></tr>`
    })
    .join('')

  const address = formatAddress(order.address ?? {})
  const subtotal = money(
    order.lines.reduce((total, line) => total + PRICE * 100 * line.qty, 0),
    order.currency,
  )
  const total = money(order.amountTotal, order.currency)
  const date = new Date(order.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#241f2b">
  <h1>Your HAPI order is confirmed</h1>
  <p>Order ${escapeHtml(order.id)} · ${escapeHtml(date)}</p>
  <table cellpadding="8" cellspacing="0" style="border-collapse:collapse">
    <tr><th align="left">Bottle</th><th align="left">Qty</th><th align="left">Unit</th><th align="left">Total</th></tr>
    ${rows}
    <tr><td colspan="3" align="right">Subtotal</td><td>${escapeHtml(subtotal)}</td></tr>
  </table>
  <p><strong>Total paid:</strong> ${escapeHtml(total)}</p>
  <p><strong>Shipping to:</strong><br>${escapeHtml(address)}</p>
  <p>Questions? Reply to this email or write to hello@hapi.water.</p>
  <p>Thanks for drinking happy.</p>
</body></html>`

  const text = [
    'Your HAPI order is confirmed',
    `Order ${order.id} · ${date}`,
    ...order.lines.map((line) => `${getVariant(line.key).name} × ${line.qty}`),
    `Subtotal: ${subtotal}`,
    `Total paid: ${total}`,
    `Shipping to: ${address}`,
    'Questions? hello@hapi.water',
  ].join('\n')

  return { subject: `Your HAPI order ${order.id}`, html, text }
}
