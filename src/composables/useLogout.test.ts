import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { logout } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { performLogout } from '@/composables/useLogout'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

vi.mock('@/api/auth', () => ({
  logout: vi.fn().mockResolvedValue(undefined),
}))

describe('performLogout', () => {
  it('clears Pinia me and does not wipe a persisted Guest cart', async () => {
    setActivePinia(createPinia())
    const session = useSessionStore()
    const guestCart = useGuestCartStore()
    session.setMe({
      id: '1',
      email: 'a@b.c',
      firstName: 'A',
      lastName: 'B',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '',
      version: 1,
    })
    guestCart.add('sku-1', 2)
    const result = await performLogout(session, guestCart)
    expect(result.meCleared).toBe(true)
    expect(session.me).toBeNull()
    expect(guestCart.itemCount).toBe(2)
    expect(result.guestCartKept).toBe(2)
  })

  it('clears Pinia me even when POST /auth/logout fails', async () => {
    setActivePinia(createPinia())
    vi.mocked(logout).mockRejectedValueOnce(new ApiError(500, 'UNKNOWN', 'Down'))
    const session = useSessionStore()
    const guestCart = useGuestCartStore()
    session.setMe({
      id: '1',
      email: 'a@b.c',
      firstName: 'A',
      lastName: 'B',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '',
      version: 1,
    })
    await expect(performLogout(session, guestCart)).rejects.toMatchObject({ status: 500 })
    expect(session.me).toBeNull()
  })
})
