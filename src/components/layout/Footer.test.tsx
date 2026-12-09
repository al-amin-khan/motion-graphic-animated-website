import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { scrollToFaq } from '../../lib/scroll'
import { Footer } from './Footer'

vi.mock('../../lib/scroll', () => ({
  scrollToFaq: vi.fn(),
  scrollToId: vi.fn(),
  scrollToTop: vi.fn(),
  setScrollLocked: vi.fn(),
}))

describe('Footer', () => {
  it('links shipping and warranty to their FAQ answers', async () => {
    const user = userEvent.setup()
    render(<Footer />)

    const shipping = screen.getByRole('link', { name: 'Shipping & returns' })
    const warranty = screen.getByRole('link', { name: 'Lifetime warranty' })
    expect(shipping).toHaveAttribute('href', '#faq-shipping')
    expect(warranty).toHaveAttribute('href', '#faq-warranty')

    await user.click(shipping)
    await user.click(warranty)
    expect(scrollToFaq).toHaveBeenCalledWith('shipping')
    expect(scrollToFaq).toHaveBeenCalledWith('warranty')
  })

  it('says plainly that the newsletter is a demo', async () => {
    const user = userEvent.setup()
    render(<Footer />)

    await user.type(screen.getByLabelText(/your email/i), 'hello@example.com')
    await user.click(screen.getByRole('button', { name: 'Sign me up' }))

    expect(screen.getByText(/no email was sent/i)).toBeInTheDocument()
  })
})
