import { describe, expect, it } from 'vitest'
import { pendingContact, shopperDeliveryStatus } from './pendingContact'

describe('pendingContact', () => {
  it('reads nested address and shopper email', () => {
    expect(
      pendingContact({
        shopperEmail: 'ada@example.com',
        address: { fullName: 'Ada', line1: '1 rue', city: 'Lyon', postalCode: '69002', country: 'FR' },
      }),
    ).toEqual({
      fullName: 'Ada',
      line1: '1 rue',
      line2: '—',
      city: 'Lyon',
      postalCode: '69002',
      country: 'France',
      email: 'ada@example.com',
    })
  })

  it('reads nested delivery status and does not stringify the address object', () => {
    expect(shopperDeliveryStatus({ delivery: { status: 'PENDING' } })).toBe('PENDING')
    expect(pendingContact({ address: { fullName: 'Ada', line1: '1 rue' } }).line1).toBe('1 rue')
  })
})
