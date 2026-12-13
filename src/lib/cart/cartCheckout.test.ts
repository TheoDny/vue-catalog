import { describe, expect, it } from 'vitest'
import { canShowCheckoutCta } from '@/lib/cart/cartCheckout'

describe('canShowCheckoutCta', () => {
  it('hides checkout when the cart is empty or the shopper is staff', () => {
    expect(canShowCheckoutCta(0, false)).toBe(false)
    expect(canShowCheckoutCta(2, true)).toBe(false)
    expect(canShowCheckoutCta(2, false)).toBe(true)
  })
})
