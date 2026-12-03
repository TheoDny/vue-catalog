import type { CartResponse } from '@/api/cart'
import { queryClient } from '@/lib/queryClient'

/**
 * Puts the latest session cart on `['cart']` so the storefront header badge
 * (`StorefrontLayout`) shows the new item count immediately.
 */
export function setSessionCartQueryData(cart: CartResponse): void {
  queryClient.setQueryData(['cart'], cart)
}
