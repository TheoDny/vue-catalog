import { describe, expect, it } from 'vitest'
import { postLoginPath } from '@/lib/auth/authRedirect'
import type { Me } from '@/api/types'

const customer: Me = {
  id: '1',
  email: 'a@b.c',
  firstName: 'A',
  lastName: 'B',
  role: 'CUSTOMER',
  photoUrl: null,
  createdAt: '',
  version: 1,
}

describe('postLoginPath', () => {
  it('sends Employee+ to staff stock', () => {
    expect(postLoginPath({ ...customer, role: 'EMPLOYEE' }, '/account')).toBe('/staff/stock')
  })

  it('honours a safe Customer redirect query', () => {
    expect(postLoginPath(customer, '/account')).toBe('/account')
  })

  it('sends Customer to catalog by default', () => {
    expect(postLoginPath(customer, null)).toBe('/catalog')
    expect(postLoginPath(customer, 'https://evil.example')).toBe('/catalog')
  })
})
