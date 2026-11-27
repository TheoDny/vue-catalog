import { computed } from 'vue'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

export function cartBadgeCount(guestCount: number, sessionItemCount: number | null, isGuest: boolean): number {
  return isGuest ? guestCount : (sessionItemCount ?? 0)
}

export function useCartCount(sessionItemCount: () => number | null) {
  const guestCart = useGuestCartStore()
  const session = useSessionStore()
  return computed(() => cartBadgeCount(guestCart.itemCount, sessionItemCount(), session.isGuest))
}
