import { afterEach, describe, expect, it, vi } from 'vitest'
import { startCheckout } from '../lib/start-checkout'

afterEach(() => vi.unstubAllGlobals())

describe('startCheckout', () => {
  it('posts the cart and navigates to the session URL', async () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    const fetchMock = vi.fn(async () =>
      Response.json({ url: 'https://checkout.stripe.com/c/pay/cs_1' }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await startCheckout([{ key: 'mint', qty: 2 }])

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/checkout',
      expect.objectContaining({ method: 'POST' }),
    )
    expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/cs_1')
  })

  it('surfaces a friendly error when checkout is unavailable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'Checkout is not configured' }, { status: 503 })),
    )
    await expect(startCheckout([{ key: 'mint', qty: 1 }])).rejects.toThrow(
      'Checkout is not configured',
    )
  })
})
