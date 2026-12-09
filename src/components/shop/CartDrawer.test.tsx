import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ShopProvider } from '../../context/shop'
import { Nav } from '../layout/Nav'
import { CartDrawer } from './CartDrawer'

function renderShop() {
  return render(
    <ShopProvider>
      <Nav />
      <CartDrawer />
    </ShopProvider>,
  )
}

async function openBag(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('link', { name: /shopping bag/i }))
}

describe('CartDrawer', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.localStorage.setItem(
      'hapi-cart',
      JSON.stringify({
        version: 1,
        variantKey: 'mint',
        lines: [
          { key: 'mint', qty: 2 },
          { key: 'peach', qty: 1 },
        ],
      }),
    )
  })

  afterEach(() => vi.unstubAllGlobals())

  it('opens from the bag button and shows each line with its subtotal', async () => {
    const user = userEvent.setup()
    renderShop()

    await openBag(user)

    expect(screen.getByRole('dialog', { name: 'Your bag' })).toBeInTheDocument()
    expect(screen.getByText('Mint Condition')).toBeInTheDocument()
    expect(screen.getByText('Peachy Keen')).toBeInTheDocument()
    expect(screen.getByText('$126')).toBeInTheDocument()
  })

  it('closes the drawer on Escape and restores focus to the bag button', async () => {
    const user = userEvent.setup()
    renderShop()
    const bag = screen.getByRole('link', { name: /shopping bag/i })

    await openBag(user)
    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(bag).toHaveFocus()
  })

  it('keeps focus inside the dialog after a line is removed', async () => {
    const user = userEvent.setup()
    renderShop()

    await openBag(user)
    await user.click(screen.getByRole('button', { name: 'Remove Peachy Keen' }))

    const dialog = screen.getByRole('dialog', { name: 'Your bag' })
    expect(dialog).toContainElement(document.activeElement as HTMLElement | null)
  })

  it('pulls focus back into the dialog if focus leaves it', async () => {
    const user = userEvent.setup()
    renderShop()
    const bag = screen.getByRole('link', { name: /shopping bag/i })

    await openBag(user)
    bag.focus()

    const dialog = screen.getByRole('dialog', { name: 'Your bag' })
    expect(dialog).toContainElement(document.activeElement as HTMLElement | null)
  })

  it('removes a line and updates the subtotal', async () => {
    const user = userEvent.setup()
    renderShop()

    await openBag(user)
    await user.click(screen.getByRole('button', { name: 'Remove Peachy Keen' }))

    expect(screen.queryByText('Peachy Keen')).not.toBeInTheDocument()
    expect(screen.getByText('$84')).toBeInTheDocument()
  })

  it('shows the real cart total on the checkout button', async () => {
    const user = userEvent.setup()
    renderShop()

    await openBag(user)

    expect(screen.getByRole('button', { name: /checkout · \$126/i })).toBeInTheDocument()
  })

  it('keeps the bag and explains an unavailable checkout', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ error: 'Checkout is not configured' }, { status: 503 })),
    )
    const user = userEvent.setup()
    renderShop()

    await openBag(user)
    await user.click(screen.getByRole('button', { name: /checkout · \$126/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/not configured yet/i)
    expect(screen.getByText('Mint Condition')).toBeInTheDocument()
  })
})
