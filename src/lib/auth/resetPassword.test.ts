import { describe, expect, it } from 'vitest'
import { resetConfirmBody } from '@/lib/auth/resetPassword'

describe('resetConfirmBody', () => {
  it('reads the route token into JSON token', () => {
    expect(resetConfirmBody('abc', 'secret123', 'secret123')).toEqual({
      token: 'abc',
      password: 'secret123',
      passwordConfirmation: 'secret123',
    })
  })
})
