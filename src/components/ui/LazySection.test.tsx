import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { LazySection } from './LazySection'

function Broken(): ReactNode {
  throw new Error('chunk failed to load')
}

describe('LazySection', () => {
  it('shows a fallback instead of taking down the page when a chunk fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)

    render(
      <LazySection minHeight="10rem">
        <Broken />
      </LazySection>,
    )

    expect(screen.getByText(/section couldn’t load/i)).toBeInTheDocument()
    expect(document.querySelector('#main')).not.toBeInTheDocument()
  })
})
