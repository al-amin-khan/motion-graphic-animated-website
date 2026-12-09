import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { ShopProvider } from '../../context/shop'
import { CheckoutNotice } from './CheckoutNotice'

function visit(query: string) {
  window.history.replaceState({}, '', `/${query}`)
}

describe('CheckoutNotice', () => {
  beforeEach(() => window.history.replaceState({}, '', '/'))

  it('shows a success message and clears the query string', () => {
    visit('?checkout=success')
    render(
      <ShopProvider>
        <CheckoutNotice />
      </ShopProvider>,
    )
    expect(screen.getByText(/order confirmed/i)).toBeInTheDocument()
  })

  it('shows a cancel message without claiming a payment', () => {
    visit('?checkout=cancelled')
    render(
      <ShopProvider>
        <CheckoutNotice />
      </ShopProvider>,
    )
    expect(screen.getByText(/checkout was cancelled/i)).toBeInTheDocument()
  })

  it('renders nothing on a normal visit', () => {
    const { container } = render(
      <ShopProvider>
        <CheckoutNotice />
      </ShopProvider>,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
