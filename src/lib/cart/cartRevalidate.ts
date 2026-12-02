import type { CartResponse } from '@/api/cart'
import type { GuestCartLine } from '@/api/types'

export function applyValidatedCart(_local: GuestCartLine[], validated: CartResponse): GuestCartLine[] {
  return validated.lines.map((line) => ({ productId: line.productId, quantity: line.quantity }))
}

export function shouldFetchSessionCart(isGuest: boolean): 'validate' | 'get' {
  return isGuest ? 'validate' : 'get'
}
