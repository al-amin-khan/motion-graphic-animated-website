import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ShopProvider } from '../../context/shop'
import { Nav } from './Nav'

describe('Nav', () => {
  it('opens the menu, marks aria-expanded, then closes on Escape and restores focus to the trigger', async () => {
    const user = userEvent.setup()
    render(
      <ShopProvider>
        <Nav />
      </ShopProvider>,
    )

    const trigger = screen.getByRole('button', { name: 'Open menu' })
    await user.click(trigger)

    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})
