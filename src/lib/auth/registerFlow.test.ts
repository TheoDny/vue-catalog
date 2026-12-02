import { describe, expect, it } from 'vitest'
import { postRegisterPath } from '@/lib/auth/registerFlow'
import type { Me } from '@/api/types'

const me: Me = {
  id: '1',
  email: 'a@b.c',
  firstName: 'A',
  lastName: 'B',
  role: 'CUSTOMER',
  photoUrl: null,
  createdAt: '',
  version: 1,
}

describe('postRegisterPath', () => {
  it('navigates to the transferred PREORDER when present', () => {
    expect(
      postRegisterPath(
        { me, adjustments: [], transferredPreorderId: 'abc' },
        '/catalog',
      ),
    ).toBe('/account/orders/abc')
  })
})
