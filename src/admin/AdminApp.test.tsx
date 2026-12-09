import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { OrderRecord } from '../lib/orders'
import { AdminApp } from './AdminApp'

const ORDERS: OrderRecord[] = [
  {
    id: 'cs_a',
    createdAt: '2026-12-09T10:00:00.000Z',
    lines: [{ key: 'mint', qty: 2 }],
    amountTotal: 8400,
    currency: 'usd',
    paymentStatus: 'paid',
    email: 'ada@example.com',
    address: { name: 'Ada', line1: '1 Main St', city: 'Berlin', country: 'DE' },
    emailStatus: 'sent',
    emailId: 're_1',
  },
  {
    id: 'cs_b',
    createdAt: '2026-12-08T10:00:00.000Z',
    lines: [{ key: 'peach', qty: 1 }],
    amountTotal: 4200,
    currency: 'usd',
    paymentStatus: 'paid',
    email: 'grace@example.com',
    address: { name: 'Grace', city: 'Paris', country: 'FR' },
    emailStatus: 'not_configured',
  },
  {
    id: 'cs_c',
    createdAt: '2026-12-07T10:00:00.000Z',
    lines: [{ key: 'oat', qty: 1 }],
    amountTotal: 4200,
    currency: 'usd',
    paymentStatus: 'pending',
    emailStatus: 'pending',
  },
]

function respond(url: string, init?: RequestInit): Response {
  if (url === '/api/orders') return Response.json({ orders: ORDERS })
  if (url === '/api/admin/login') return Response.json({ ok: true })
  if (url === '/api/admin/logout') return Response.json({ ok: true })
  throw new Error(`unexpected fetch: ${url} ${init?.method ?? 'GET'}`)
}

/** Starts unauthorized; only after a successful POST /login does orders become readable. */
function mockLoginFlow() {
  let loggedIn = false
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (url === '/api/admin/login') {
        loggedIn = true
        return respond(url, init)
      }
      if (url === '/api/orders' && !loggedIn) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return respond(url, init)
    }),
  )
}

describe('AdminApp', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/admin')
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === '/api/orders') return Response.json({ error: 'Unauthorized' }, { status: 401 })
        return respond(url)
      }),
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  it('shows the login screen when the API says unauthorized', async () => {
    render(<AdminApp />)
    expect(await screen.findByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows the dashboard after a successful login', async () => {
    const user = userEvent.setup()
    mockLoginFlow()

    render(<AdminApp />)
    await user.type(await screen.findByLabelText(/password/i), 'secret')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('2')).toBeInTheDocument()
    expect(screen.getByText('ada@example.com')).toBeInTheDocument()
    expect(screen.getByText(/1 unpaid checkout/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument()
  })

  it('filters orders by email', async () => {
    const user = userEvent.setup()
    mockLoginFlow()

    render(<AdminApp />)
    await user.type(await screen.findByLabelText(/password/i), 'secret')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    await user.type(await screen.findByLabelText(/search orders/i), 'grace')

    await waitFor(() => expect(screen.queryByText('ada@example.com')).not.toBeInTheDocument())
    expect(screen.getByText('grace@example.com')).toBeInTheDocument()
  })

  it('shows the address and email status in the detail panel', async () => {
    const user = userEvent.setup()
    mockLoginFlow()

    render(<AdminApp />)
    await user.type(await screen.findByLabelText(/password/i), 'secret')
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    await user.click(await screen.findByRole('button', { name: /view order cs_a/i }))

    expect(screen.getByText(/1 Main St/)).toBeInTheDocument()
    expect(screen.getByText(/re_1/)).toBeInTheDocument()
  })

  it('reports an unconfigured store explicitly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({ error: 'Orders storage is not configured' }, { status: 503 }),
      ),
    )
    render(<AdminApp />)
    expect(await screen.findByText(/storage is not configured/i)).toBeInTheDocument()
  })
})
