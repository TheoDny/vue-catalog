import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { credentialsBanner, emailTakenBanner } from '@/lib/auth/authErrors'

describe('credentialsBanner', () => {
  it('uses the same INVALID_CREDENTIALS copy whether the email exists or not', () => {
    const missing = credentialsBanner(new ApiError(401, 'INVALID_CREDENTIALS', 'nope'))
    const wrong = credentialsBanner(new ApiError(401, 'INVALID_CREDENTIALS', 'other'))
    expect(missing).toBe(wrong)
    expect(missing).toBe('Email or password is incorrect.')
  })
})

describe('emailTakenBanner', () => {
  it('does not mention staff versus Customer', () => {
    const copy = emailTakenBanner(new ApiError(409, 'EMAIL_TAKEN', 'taken'))
    expect(copy).toBe('An account already uses this email.')
    expect(copy?.toLowerCase()).not.toContain('staff')
    expect(copy?.toLowerCase()).not.toContain('customer')
  })
})
