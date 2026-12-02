import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'

describe('empty cart', () => {
  it('uses empty cart copy and a catalog CTA', () => {
    expect(emptyCopy.cart.title).toBe('Your cart is empty')
    expect(emptyCopy.cart.description).toContain('catalog')
  })
})
