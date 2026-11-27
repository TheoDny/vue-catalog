export const forgotPasswordSuccessCopy =
  'If that email is on file, we sent a reset link. Check your inbox.'

export function canRequestPasswordReset(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}
