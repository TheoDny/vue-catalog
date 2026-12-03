import { addCartLine } from '@/api/cart'
import { setSessionCartQueryData } from '@/lib/cart/cartQueryCache'
import { toastAdjustments } from '@/lib/toasts'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

export async function addOneToCart(productId: string, quantity = 1): Promise<void> {
  const qty = Math.max(1, Math.floor(quantity) || 1)
  const session = useSessionStore()
  const guestCart = useGuestCartStore()
  if (session.isGuest) {
    guestCart.add(productId, qty)
    return
  }
  const cart = await addCartLine(productId, qty)
  setSessionCartQueryData(cart)
  if (cart.adjustments?.length) toastAdjustments(cart.adjustments)
}
