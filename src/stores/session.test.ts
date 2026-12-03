import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/errors'
import { useSessionStore } from '@/stores/session'

vi.mock('@/api/me', () => ({
  getMe: vi.fn(),
}))

import { getMe } from '@/api/me'

describe('session store', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('treats 401 from GET /me as Guest', async () => {
    setActivePinia(createPinia())
    vi.mocked(getMe).mockRejectedValue(
      new ApiError(401, 'UNAUTHENTICATED', 'Not signed in'),
    )

    const session = useSessionStore()
    await session.load()

    expect(session.me).toBeNull()
    expect(session.isGuest).toBe(true)
    expect(session.loaded).toBe(true)
  })

  it('does not mark Guest when GET /me fails for a reason other than 401', async () => {
    setActivePinia(createPinia())
    vi.mocked(getMe).mockRejectedValue(new ApiError(503, 'UNAVAILABLE', 'Down'))

    const session = useSessionStore()
    await expect(session.load()).rejects.toMatchObject({ status: 503 })
    expect(session.loaded).toBe(false)
    expect(session.isGuest).toBe(false)
    expect(session.me).toBeNull()
  })

  it('stores me when GET /me succeeds', async () => {
    setActivePinia(createPinia())
    vi.mocked(getMe).mockResolvedValue({
      id: '018f',
      email: 'ada@example.com',
      firstName: 'Ada',
      lastName: 'Lovelace',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
      version: 1,
    })

    const session = useSessionStore()
    await session.load()

    expect(session.isCustomer).toBe(true)
    expect(session.isStaff).toBe(false)
    expect(session.me?.email).toBe('ada@example.com')
  })
})
