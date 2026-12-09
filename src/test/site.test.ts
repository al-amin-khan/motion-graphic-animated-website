import { describe, expect, it } from 'vitest'
import { VARIANTS, getVariant, type VariantKey } from '../data/site'

describe('getVariant', () => {
  it('falls back to the first variant for an unknown key', () => {
    expect(getVariant('unknown' as VariantKey)).toEqual(VARIANTS[0])
  })
})
