import { api } from '@/api/client'
import type { Page } from '@/api/types'

export interface Address {
  id: string
  fullName: string
  line1: string
  line2?: string | null
  city: string
  postalCode: string
  country: string
  default?: boolean
  isDefault?: boolean
  version?: number
}

export interface OrderSummary {
  id: string
  reference: string
  status: string
  totalTtc: number
  itemCount?: number
  createdAt?: string
}

export interface AccountOverview {
  firstName: string
  lastName?: string
  email?: string
  currentOrder?: OrderSummary | null
  defaultAddress?: Address | null
  recentOrder?: OrderSummary | null
  openOrderCount?: number
}

export function getOverview(): Promise<AccountOverview> {
  return api('/account/overview')
}

export function getAddresses(): Promise<{ items: Address[] }> {
  return api('/account/addresses')
}

export function createAddress(body: {
  fullName: string
  line1: string
  line2?: string
  city: string
  postalCode: string
  country: string
  defaultAddress?: boolean
}): Promise<Address> {
  return api('/account/addresses', { method: 'POST', body })
}

export function patchAddress(id: string, body: Partial<Address> & { version?: number }): Promise<Address> {
  return api(`/account/addresses/${id}`, { method: 'PATCH', body })
}

export function deleteAddress(id: string): Promise<void> {
  return api(`/account/addresses/${id}`, { method: 'DELETE' })
}

export function setDefaultAddress(id: string): Promise<Address> {
  return api(`/account/addresses/${id}/default`, { method: 'POST' })
}

export function getAccountOrders(list: 'CURRENT' | 'PAST', page = 1): Promise<Page<OrderSummary>> {
  return api(`/account/orders?list=${list}&page=${page}`)
}

export function getAccountOrder(orderId: string): Promise<Record<string, unknown>> {
  return api(`/account/orders/${orderId}`)
}

export function payOrder(orderId: string): Promise<void> {
  return api(`/account/orders/${orderId}/pay`, { method: 'POST' })
}

export function cancelOrder(orderId: string, motive?: string): Promise<Record<string, unknown>> {
  return api(`/account/orders/${orderId}/cancel`, { method: 'POST', body: motive ? { motive } : {} })
}

export interface SessionItem {
  id: string
  current: boolean
  deviceType?: string
  browserName?: string
  browserVersion?: string
  operatingSystem?: string
  userAgentLabel: string
  ipAddress?: string
  startedAt?: string
  lastSeenAt: string
  acceptLanguage?: string
  timeZone?: string
}

export function getMeSessions(): Promise<{ items: SessionItem[] }> {
  return api('/me/sessions')
}

export function revokeSession(sessionId: string): Promise<void> {
  return api(`/me/sessions/${sessionId}`, { method: 'DELETE' })
}

export function patchMe(body: { firstName: string; lastName: string; version: number }): Promise<unknown> {
  return api('/me', { method: 'PATCH', body })
}

export function patchMeEmail(body: { email: string; currentPassword: string; version: number }): Promise<unknown> {
  return api('/me/email', { method: 'PATCH', body })
}

export function patchPassword(body: {
  currentPassword: string
  password: string
  passwordConfirmation: string
}): Promise<void> {
  return api('/me/password', { method: 'PATCH', body })
}

export function putMePhoto(file: Blob): Promise<unknown> {
  const body = new FormData()
  body.append('file', file, 'photo.jpg')
  return api('/me/photo', { method: 'PUT', body })
}

export function deleteMePhoto(): Promise<void> {
  return api('/me/photo', { method: 'DELETE' })
}
