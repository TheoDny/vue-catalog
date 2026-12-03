import { describe, expect, it } from 'vitest'
import { checkoutRequest, customerCheckoutReady, guestCheckoutReady } from './checkoutRequest'

describe('checkoutRequest', () => {
  it('sends lines and optional addressId', () => {
    expect(checkoutRequest({ lines: [{ productId: 'p', quantity: 2 }], addressId: 'a1' })).toEqual({
      lines: [{ productId: 'p', quantity: 2 }],
      addressId: 'a1',
    })
  })

  it('requires France postal code and email for guests', () => {
    const address = { fullName: 'Ada', line1: '1 rue', city: 'Lyon', postalCode: '69002', country: 'FR' }
    expect(guestCheckoutReady('ada@example.com', address)).toBe(true)
    expect(guestCheckoutReady('ada', address)).toBe(false)
    expect(guestCheckoutReady('ada@', address)).toBe(false)
    expect(customerCheckoutReady('addr', 1)).toBe(true)
    expect(customerCheckoutReady(undefined, 1)).toBe(false)
  })
})
