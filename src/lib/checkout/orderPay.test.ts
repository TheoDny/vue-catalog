import { describe, expect, it } from 'vitest'
import { paidOrderPath } from '@/lib/checkout/paidOrderPath'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'

describe('order pay', () => {
  it('hides pay for Employee+', () => {
    expect(canConfirmPreorder(true, 1)).toBe(false)
  })

  it('sends a guest to paid order detail from accessToken', () => {
    expect(paidOrderPath({ accessToken: 'secret-token' })).toBe('/orders/secret-token')
  })

  it('sends a customer to account order detail', () => {
    expect(paidOrderPath({}, 'order-1')).toBe('/account/orders/order-1')
  })

  it('does not fall back to catalog when the access token is missing', () => {
    expect(paidOrderPath({})).toBeNull()
  })
})
