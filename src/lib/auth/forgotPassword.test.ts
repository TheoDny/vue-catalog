import { describe, expect, it } from 'vitest'
import { canRequestPasswordReset, forgotPasswordSuccessCopy } from '@/lib/auth/forgotPassword'

describe('forgot password', () => {
  it('always uses the same success copy for known and unknown emails', () => {
    expect(forgotPasswordSuccessCopy).toContain('If that email is on file')
  })

  it('keeps invalid email client-side and does not treat it as ready to POST', () => {
    expect(canRequestPasswordReset('not-an-email')).toBe(false)
    expect(canRequestPasswordReset('ada@example.com')).toBe(true)
  })
})
