import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ShopProvider } from '../context/shop'
import { useShop } from '../context/shop-context'

function Probe() {
  const { cartCount } = useShop()
  return <span>{cartCount}</span>
}

describe('ShopProvider', () => {
  it('renders even when the localStorage getter throws', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('storage blocked')
      },
    })

    try {
      expect(() =>
        render(
          <ShopProvider>
            <Probe />
          </ShopProvider>,
        ),
      ).not.toThrow()
      expect(screen.getByText('0')).toBeInTheDocument()
    } finally {
      Reflect.deleteProperty(window, 'localStorage')
    }
  })
})
