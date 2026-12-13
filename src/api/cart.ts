import { api } from '@/api/client'
import type { CartAdjustment, GuestCartLine } from '@/api/types'

export interface CartLine {
  productId: string
  name: string
  brand?: string
  quantity: number
  /** Some payloads send this; live catalog JSON uses `priceTtc`. */
  unitPriceTtc?: number
  lineTotalTtc?: number
  priceTtc?: number
  vatPercentage?: number
  imageUrl?: string | null
}

export interface CartResponse {
  itemCount: number
  lines: CartLine[]
  subtotalTtc?: number
  totalTtc?: number
  adjustments?: CartAdjustment[]
}

export function getCart(): Promise<CartResponse> {
  return api('/cart')
}

export function validateGuestCart(lines: GuestCartLine[]): Promise<CartResponse> {
  return api('/cart/validate', { method: 'POST', body: { lines } })
}

export function addCartLine(productId: string, quantity = 1): Promise<CartResponse> {
  return api('/cart/lines', { method: 'POST', body: { productId, quantity } })
}

export function patchCartLine(productId: string, quantity: number): Promise<CartResponse> {
  return api(`/cart/lines/${productId}`, { method: 'PATCH', body: { quantity } })
}

export function deleteCartLine(productId: string): Promise<CartResponse> {
  return api(`/cart/lines/${productId}`, { method: 'DELETE' })
}

export function mergeCart(lines: GuestCartLine[]): Promise<CartResponse> {
  return api('/cart/merge', { method: 'POST', body: { lines } })
}
