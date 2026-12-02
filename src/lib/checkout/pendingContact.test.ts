import { describe, expect, it } from 'vitest'
import { pendingContact } from './pendingContact'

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
})
