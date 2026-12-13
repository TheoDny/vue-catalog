import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/errors'
import { SESSION_BOOT_RETRY_MS, useSessionStore } from '@/stores/session'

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

  it('shares one in-flight GET /me across concurrent load calls', async () => {
    setActivePinia(createPinia())
    let resolveMe!: (value: {
      id: string
      email: string
      firstName: string
      lastName: string
      role: 'CUSTOMER'
      photoUrl: null
      createdAt: string
      version: number
    }) => void
    vi.mocked(getMe).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveMe = resolve
        }),
    )

    const session = useSessionStore()
    const first = session.load()
    const second = session.load()
    resolveMe({
      id: '018f',
      email: 'ada@example.com',
      firstName: 'Ada',
      lastName: 'Lovelace',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
      version: 1,
    })
    await Promise.all([first, second])

    expect(getMe).toHaveBeenCalledTimes(1)
    expect(session.loaded).toBe(true)
  })

  it('retries GET /me until the session loads', async () => {
    vi.useFakeTimers()
    setActivePinia(createPinia())
    vi.mocked(getMe)
      .mockRejectedValueOnce(new ApiError(503, 'UNAVAILABLE', 'Down'))
      .mockResolvedValueOnce({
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
    const pending = session.loadUntilReady()
    await vi.advanceTimersByTimeAsync(SESSION_BOOT_RETRY_MS)
    await pending

    expect(getMe).toHaveBeenCalledTimes(2)
    expect(session.loaded).toBe(true)
    vi.useRealTimers()
  })
})
