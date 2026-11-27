import { addCartLine } from '@/api/cart'
import { toastAdjustments } from '@/lib/toasts'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

export async function addOneToCart(productId: string): Promise<void> {
  const session = useSessionStore()
  const guestCart = useGuestCartStore()
  if (session.isGuest) {
    guestCart.add(productId, 1)
    return
  }
  const cart = await addCartLine(productId, 1)
  if (cart.adjustments?.length) toastAdjustments(cart.adjustments)
}
