import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { scrollToFaq } from '../lib/scroll'
import { Faq } from './Faq'

describe('Faq', () => {
  it('opens the matching answer when asked to focus an FAQ id', async () => {
    render(<Faq />)

    expect(screen.getByRole('button', { name: 'Is it actually leakproof?' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )

    scrollToFaq('shipping')

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'When does it ship?' })).toHaveAttribute(
        'aria-expanded',
        'true',
      ),
    )
    expect(screen.getByRole('button', { name: 'Is it actually leakproof?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })
})
