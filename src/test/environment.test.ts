import { expect, it } from 'vitest'

it('provides a DOM', () => {
  expect(document.body).toBeInTheDocument()
})
