import type { CartResponse } from '@/api/cart'
import type { GuestCartLine } from '@/api/types'

/** Replace local guest quantities with the validate payload (drops products the API omitted). */
export function applyValidatedCart(_local: GuestCartLine[], validated: CartResponse): GuestCartLine[] {
  return validated.lines.map((line) => ({ productId: line.productId, quantity: line.quantity }))
}

/** Guest cart with no local lines — do not POST `/cart/validate` (API 400). */
export function emptyCartResponse(): CartResponse {
  return { itemCount: 0, lines: [] }
}

/** Which cart API to call on the cart page after `session.loaded`. */
export function shouldFetchSessionCart(
  isGuest: boolean,
  guestLineCount = 1,
): 'validate' | 'get' | 'empty' {
  if (!isGuest) return 'get'
  return guestLineCount === 0 ? 'empty' : 'validate'
}
