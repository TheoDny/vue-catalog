import { api } from '@/api/client'
import type { GuestCartLine } from '@/api/types'

export interface CheckoutPreview {
  lines: { productId: string; name: string; quantity: number; lineTotalTtc: number }[]
  totalTtc: number
  canConfirm: boolean
}

export function previewCheckout(body?: { guestCart?: GuestCartLine[]; addressId?: string }): Promise<CheckoutPreview> {
  return api('/checkout/preview', { method: 'POST', body: body ?? {} })
}

export function createPreorder(body: Record<string, unknown>): Promise<{ id: string; unpaidToken?: string; status: string }> {
  return api('/checkout/preorders', { method: 'POST', body })
}

export function getUnpaidPreorder(token: string): Promise<Record<string, unknown>> {
  return api(`/preorders/unpaid/${token}`)
}

export function payUnpaidPreorder(token: string): Promise<void> {
  return api(`/preorders/unpaid/${token}/pay`, { method: 'POST' })
}

export function cancelUnpaidPreorder(token: string): Promise<void> {
  return api(`/preorders/unpaid/${token}/cancel`, { method: 'POST' })
}

export function getOrderAccess(token: string): Promise<Record<string, unknown>> {
  return api(`/orders/access/${token}`)
}
