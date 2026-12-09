import { useState } from 'react'
import { PRICE, getVariant } from '../data/site'
import { formatAddress } from '../lib/email'
import { summarizeOrders, type OrderRecord } from '../lib/orders'

function money(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100)
}

function date(value: string): string {
  return new Date(value).toLocaleDateString('en-GB')
}

function StatusPill({ value }: { value: string }) {
  const tone =
    value === 'paid' || value === 'sent'
      ? 'bg-mint-200'
      : value === 'failed'
        ? 'bg-peach-200'
        : 'bg-cream'
  return (
    <span
      className={`rounded-full border-2 border-ink/15 ${tone} px-3 py-1 text-[0.65rem] font-bold`}
    >
      {value}
    </span>
  )
}

export function AdminDashboard({
  orders,
  onSignOut,
}: {
  orders: OrderRecord[]
  onSignOut: () => void
}) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<OrderRecord | null>(null)
  const summary = summarizeOrders(orders)
  const filtered = orders.filter(
    (order) =>
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      (order.email ?? '').toLowerCase().includes(search.toLowerCase()),
  )

  const figures = [
    { label: 'Paid orders', value: String(summary.count) },
    { label: 'Revenue', value: money(summary.revenue, 'usd') },
    { label: 'Average order', value: money(summary.average, 'usd') },
    {
      label: 'Last order',
      value: summary.lastOrder ? date(summary.lastOrder) : '—',
    },
  ]

  return (
    <main className="min-h-[100svh] bg-mint-50 px-5 py-12 text-ink sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-[0.6rem] font-bold tracking-[0.24em] text-ink/45 uppercase">
              HAPI · Orders
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,5vw,3.4rem)] leading-none font-extrabold tracking-tight">
              The order book.
            </h1>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="sticker-sm rounded-full bg-cream px-5 py-2.5 font-display text-[0.75rem] font-bold"
          >
            Sign out
          </button>
        </header>

        <section className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {figures.map((figure) => (
            <div key={figure.label} className="sticker rounded-2xl bg-white/70 p-5">
              <p className="font-display text-[0.58rem] font-bold tracking-[0.2em] text-ink/45 uppercase">
                {figure.label}
              </p>
              <p className="mt-2 font-display text-2xl font-extrabold tracking-tight">
                {figure.value}
              </p>
            </div>
          ))}
        </section>

        <section className="sticker mt-6 overflow-hidden rounded-2xl bg-white/70">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/10 p-5">
            <div>
              <h2 className="font-display text-xl font-bold">Recent orders</h2>
              {summary.pending > 0 && (
                <p className="mt-1 text-[0.72rem] text-ink/50">
                  {summary.pending} unpaid checkout{summary.pending === 1 ? '' : 's'} not counted in
                  the figures.
                </p>
              )}
            </div>
            <label htmlFor="order-search" className="sr-only">
              Search orders
            </label>
            <input
              id="order-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search email or order id"
              className="w-full max-w-xs rounded-full border-2 border-ink/25 bg-cream px-5 py-2 text-[0.8rem] focus:outline-none"
            />
          </div>

          {filtered.length === 0 ? (
            <p className="p-8 text-center text-[0.85rem] text-ink/50">
              {orders.length === 0 ? 'No orders yet.' : 'No orders match that search.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[56rem] border-collapse text-left text-[0.82rem]">
                <thead>
                  <tr className="font-display text-[0.58rem] font-bold tracking-[0.18em] text-ink/45 uppercase">
                    <th className="p-4">Date</th>
                    <th className="p-4">Order</th>
                    <th className="p-4">Buyer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Email</th>
                    <th className="p-4" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order.id} className="border-t-2 border-ink/10">
                      <td className="p-4 whitespace-nowrap">{date(order.createdAt)}</td>
                      <td className="p-4 font-display font-bold">{order.id}</td>
                      <td className="p-4">{order.email ?? '—'}</td>
                      <td className="p-4">
                        {order.lines
                          .map((line) => `${getVariant(line.key).name} × ${line.qty}`)
                          .join(', ')}
                      </td>
                      <td className="p-4 font-display font-bold">
                        {money(order.amountTotal, order.currency)}
                      </td>
                      <td className="p-4">
                        <StatusPill value={order.paymentStatus} />
                      </td>
                      <td className="p-4">
                        <StatusPill value={order.emailStatus} />
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => setSelected(order)}
                          aria-label={`View order ${order.id}`}
                          className="underline decoration-2 underline-offset-2"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <section className="sticker mt-6 rounded-2xl bg-butter-soft p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-display text-[0.58rem] font-bold tracking-[0.2em] text-ink/50 uppercase">
                  Order detail · {date(selected.createdAt)}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold">{selected.id}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close order detail"
                className="text-ink/50 hover:text-ink"
              >
                ×
              </button>
            </div>
            <dl className="mt-5 grid gap-4 text-[0.85rem] sm:grid-cols-2">
              <div>
                <dt className="font-bold text-ink/50">Buyer</dt>
                <dd className="mt-1">{selected.email ?? '—'}</dd>
              </div>
              <div>
                <dt className="font-bold text-ink/50">Shipping address</dt>
                <dd className="mt-1">{formatAddress(selected.address ?? {}) || '—'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-bold text-ink/50">Items</dt>
                <dd className="mt-1">
                  <ul className="space-y-1">
                    {selected.lines.map((line) => (
                      <li key={line.key}>
                        {getVariant(line.key).name} × {line.qty} ·{' '}
                        {money(PRICE * 100 * line.qty, selected.currency)}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink/50">Payment</dt>
                <dd className="mt-1">
                  <StatusPill value={selected.paymentStatus} />
                </dd>
              </div>
              <div>
                <dt className="font-bold text-ink/50">Confirmation email</dt>
                <dd className="mt-1">
                  <StatusPill value={selected.emailStatus} />
                  {selected.emailId ? ` · ${selected.emailId}` : ''}
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </main>
  )
}
