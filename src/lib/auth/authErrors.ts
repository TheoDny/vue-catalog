import { ApiError } from '@/api/errors'

/** Same copy whether the email exists or not. */
export function credentialsBanner(error: unknown): string | null {
  if (error instanceof ApiError && error.code === 'INVALID_CREDENTIALS') {
    return 'Email or password is incorrect.'
  }
  return null
}

export function emailTakenBanner(error: unknown): string | null {
  if (error instanceof ApiError && error.code === 'EMAIL_TAKEN') {
    return 'An account already uses this email.'
  }
  return null
}
