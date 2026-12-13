import { z } from 'zod'

/** Shared email field for auth, account, and guest checkout. */
export const emailField = z.string().trim().min(1, 'Enter your email').email('Enter a valid email')

/** True when `value` is a trimmed RFC-like email (Zod `.email()`). */
export function isValidEmail(value: string): boolean {
  return emailField.safeParse(value).success
}
