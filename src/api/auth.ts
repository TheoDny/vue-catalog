import { api } from '@/api/client'
import type { CartAdjustment, GuestCartLine, Me } from '@/api/types'

export interface LoginResponse {
  me: Me
  cart?: unknown
  adjustments: CartAdjustment[]
}

export interface RegisterResponse extends LoginResponse {
  transferredPreorderId: string | null
}

export function login(body: {
  email: string
  password: string
  guestCart?: GuestCartLine[]
}): Promise<LoginResponse> {
  return api('/auth/login', { method: 'POST', body })
}

export function register(body: {
  email: string
  password: string
  passwordConfirmation: string
  firstName: string
  lastName: string
  guestCart?: GuestCartLine[]
}): Promise<RegisterResponse> {
  return api('/auth/register', { method: 'POST', body })
}

export function logout(): Promise<void> {
  return api('/auth/logout', { method: 'POST' })
}

export function requestPasswordReset(email: string): Promise<void> {
  return api('/auth/password-resets', { method: 'POST', body: { email } })
}

export function confirmPasswordReset(body: {
  token: string
  password: string
  passwordConfirmation: string
}): Promise<void> {
  return api('/auth/password-resets/confirm', { method: 'POST', body })
}

export function getInvitation(token: string): Promise<{ email: string; role: string }> {
  return api(`/auth/invitations/${token}`)
}

export function acceptInvitation(
  token: string,
  body: {
    password: string
    passwordConfirmation: string
    firstName: string
    lastName: string
  },
): Promise<{ me: Me }> {
  return api(`/auth/invitations/${token}/accept`, { method: 'POST', body })
}
