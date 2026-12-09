import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { ShopProvider } from '../context/shop'
import { useShop } from '../context/shop-context'
import { Buy } from './Buy'

function CartCountProbe() {
  const { cartCount } = useShop()
  return <span data-testid="cart-count">{cartCount}</span>
}

function renderBuy() {
  return render(
    <ShopProvider>
      <Buy />
      <CartCountProbe />
    </ShopProvider>,
  )
}

describe('Buy', () => {
  beforeEach(() => window.localStorage.clear())

  it('clamps quantity between 1 and 9', async () => {
    const user = userEvent.setup()
    renderBuy()

    const decrease = screen.getByRole('button', { name: 'Decrease quantity' })
    const increase = screen.getByRole('button', { name: 'Increase quantity' })

    expect(decrease).toBeDisabled()
    await user.click(increase)
    await user.click(increase)
    expect(decrease).toBeEnabled()

    for (let i = 0; i < 7; i += 1) await user.click(increase)
    expect(increase).toBeDisabled()
  })

  it('does not claim an add that the nine-item cap discards', async () => {
    window.localStorage.setItem(
      'hapi-cart',
      JSON.stringify({
        version: 1,
        variantKey: 'peach',
        lines: [{ key: 'peach', qty: 9 }],
      }),
    )
    const user = userEvent.setup()
    renderBuy()

    await user.click(screen.getByRole('button', { name: /add to bag/i }))

    expect(screen.getByRole('status')).toHaveTextContent(/max of 9/i)
  })

  it('adds the selected quantity to the bag', async () => {
    const user = userEvent.setup()
    renderBuy()

    await user.click(screen.getByRole('button', { name: 'Increase quantity' }))
    await user.click(screen.getByRole('button', { name: 'Increase quantity' }))
    await user.click(screen.getByRole('button', { name: /add 3 to bag/i }))

    expect(screen.getByTestId('cart-count')).toHaveTextContent('3')
  })
})
