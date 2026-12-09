import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { ShopProvider } from '../../context/shop'
import { useShop } from '../../context/shop-context'
import { CHECKOUT_MARKER } from '../../lib/start-checkout'
import { CheckoutNotice } from './CheckoutNotice'

function visit(query: string) {
  window.history.replaceState({}, '', `/${query}`)
}

function seedCart() {
  window.localStorage.setItem(
    'hapi-cart',
    JSON.stringify({ version: 1, variantKey: 'mint', lines: [{ key: 'mint', qty: 2 }] }),
  )
}

function CartProbe() {
  const { cartCount } = useShop()
  return <p data-testid="cart-count">{cartCount}</p>
}

function renderNotice() {
  return render(
    <ShopProvider>
      <CartProbe />
      <CheckoutNotice />
    </ShopProvider>,
  )
}

describe('CheckoutNotice', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  it('shows a success message and clears the cart when checkout started here', async () => {
    seedCart()
    window.sessionStorage.setItem(CHECKOUT_MARKER, String(Date.now()))
    visit('?checkout=success')
    renderNotice()

    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('cart-count')).toHaveTextContent('0'))
    expect(window.sessionStorage.getItem(CHECKOUT_MARKER)).toBeNull()
  })

  it('keeps the cart when a shared success link is opened', async () => {
    seedCart()
    visit('?checkout=success')
    renderNotice()

    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument()
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2')
  })

  it('ignores a stale checkout marker', async () => {
    seedCart()
    window.sessionStorage.setItem(CHECKOUT_MARKER, String(Date.now() - 3 * 60 * 60 * 1000))
    visit('?checkout=success')
    renderNotice()

    expect(screen.getByTestId('cart-count')).toHaveTextContent('2')
  })

  it('shows a cancel message without claiming a payment and clears the marker', () => {
    window.sessionStorage.setItem(CHECKOUT_MARKER, String(Date.now()))
    visit('?checkout=cancelled')
    renderNotice()
    expect(screen.getByText(/checkout was cancelled/i)).toBeInTheDocument()
    expect(window.sessionStorage.getItem(CHECKOUT_MARKER)).toBeNull()
  })

  it('ignores unknown status values', () => {
    visit('?checkout=something-else')
    const { container } = renderNotice()
    expect(container.querySelector('[role="status"]')).toBeNull()
  })

  it('renders nothing on a normal visit', () => {
    const { container } = renderNotice()
    expect(container.querySelector('[role="status"]')).toBeNull()
  })
})
