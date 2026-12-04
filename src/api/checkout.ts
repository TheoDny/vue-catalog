import { api } from '@/api/client'
import type { CheckoutRequest } from '@/lib/checkout/checkoutRequest'
import type { GuestCartLine } from '@/api/types'

export interface CheckoutPreviewLine {
  productId: string
  name: string
  brand?: string | null
  imageUrl?: string | null
  quantity: number
  unitTtc?: number
  vatPercentage?: number
  lineHt?: number
  lineVat?: number
  lineTtc?: number
  lineTotalTtc?: number
  priceTtc?: number
}

export interface CheckoutPreview {
  lines: CheckoutPreviewLine[]
  totalTtc: number
  totalHt?: number
  totalVat?: number
  deliveryFee?: number
  deliveryServiceLabel?: string
  canConfirm: boolean
  blockReason?: string | null
  email?: string
  address?: Record<string, unknown>
  adjustments?: { productId: string; type: string }[]
}

export function previewCheckout(body: CheckoutRequest): Promise<CheckoutPreview> {
  return api('/checkout/preview', { method: 'POST', body })
}

export function createPreorder(body: CheckoutRequest): Promise<Record<string, unknown> & { id?: string; unpaidToken?: string }> {
  return api('/checkout/preorders', { method: 'POST', body })
}

export function getUnpaidPreorder(token: string): Promise<Record<string, unknown>> {
  return api(`/preorders/unpaid/${token}`)
}

export function payUnpaidPreorder(token: string): Promise<Record<string, unknown>> {
  return api(`/preorders/unpaid/${token}/pay`, { method: 'POST' })
}

export function cancelUnpaidPreorder(token: string): Promise<{ deleted?: boolean; restoredLines?: GuestCartLine[] }> {
  return api(`/preorders/unpaid/${token}/cancel`, { method: 'POST' })
}

export function getOrderAccess(token: string): Promise<Record<string, unknown>> {
  return api(`/orders/access/${token}`)
}
