import { useRouter } from 'vue-router'
import { logout as logoutRequest } from '@/api/auth'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

/**
 * POST /auth/logout, clear `me`, keep Guest cart, go home.
 */
export async function performLogout(
  session: ReturnType<typeof useSessionStore>,
  guestCart: ReturnType<typeof useGuestCartStore>,
): Promise<{ meCleared: boolean; guestCartKept: number }> {
  const kept = guestCart.itemCount
  await logoutRequest()
  session.clear()
  return { meCleared: session.me === null, guestCartKept: kept }
}

export function useLogout() {
  const router = useRouter()
  const session = useSessionStore()
  const guestCart = useGuestCartStore()

  async function logout(): Promise<void> {
    await performLogout(session, guestCart)
    await router.push('/')
  }

  return { logout }
}
