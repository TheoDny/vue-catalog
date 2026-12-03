import { describe, expect, it } from 'vitest'
import {
  checkoutRequest,
  checkoutReviewLines,
  customerCheckoutReady,
  guestCheckoutReady,
  selectedCheckoutLines,
} from './checkoutRequest'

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

  it('keeps only selected product ids when a selection exists', () => {
    const lines = [
      { productId: 'a', quantity: 1 },
      { productId: 'b', quantity: 2 },
    ]
    expect(selectedCheckoutLines(lines, ['b'])).toEqual([{ productId: 'b', quantity: 2 }])
    expect(selectedCheckoutLines(lines, null)).toEqual(lines)
  })

  it('shows local guest lines until preview returns', () => {
    const local = [{ productId: 'a', quantity: 3, name: 'Pan' }]
    expect(checkoutReviewLines(undefined, [], local, ['a'])).toEqual(local)
    expect(
      checkoutReviewLines([{ productId: 'a', quantity: 3, name: 'Live' }], local, local, ['a']),
    ).toEqual([{ productId: 'a', quantity: 3, name: 'Live' }])
  })
})
