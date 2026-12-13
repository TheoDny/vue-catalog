import { describe, expect, it } from 'vitest'
import { cartBadgeCount } from '@/composables/useCartCount'

describe('cartBadgeCount', () => {
  it('uses Guest store count for guests and itemCount for sessions', () => {
    expect(cartBadgeCount(3, 9, true)).toBe(3)
    expect(cartBadgeCount(3, 9, false)).toBe(9)
  })
})
