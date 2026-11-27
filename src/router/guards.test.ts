import { describe, expect, it, vi } from 'vitest'
import { requiredStaffRole, staffGuard } from '@/router/guards'
import type { Me } from '@/api/types'

function me(role: Me['role']): Me {
  return {
    id: '1',
    email: 'a@b.c',
    firstName: 'A',
    lastName: 'B',
    role,
    photoUrl: null,
    createdAt: '',
    version: 1,
  }
}

describe('staffGuard', () => {
  it('sends unauthenticated /staff/* to login with redirect', async () => {
    const next = vi.fn()
    await staffGuard(
      { path: '/staff/stock', fullPath: '/staff/stock' } as never,
      {} as never,
      next,
      { loaded: true, isGuest: true, me: null, load: vi.fn() } as never,
    )
    expect(next).toHaveBeenCalledWith({ path: '/login', query: { redirect: '/staff/stock' } })
  })

  it('sends Customer /staff/* to access-denied without staff payload', async () => {
    const next = vi.fn()
    await staffGuard(
      { path: '/staff/stock', fullPath: '/staff/stock' } as never,
      {} as never,
      next,
      { loaded: true, isGuest: false, me: me('CUSTOMER'), load: vi.fn() } as never,
    )
    expect(next).toHaveBeenCalledWith({ name: 'access-denied' })
  })

  it('sends Employee on a Manager route to 403', async () => {
    expect(requiredStaffRole('/staff/categories')).toBe('MANAGER')
    const next = vi.fn()
    await staffGuard(
      { path: '/staff/categories', fullPath: '/staff/categories' } as never,
      {} as never,
      next,
      { loaded: true, isGuest: false, me: me('EMPLOYEE'), load: vi.fn() } as never,
    )
    expect(next).toHaveBeenCalledWith({ name: 'access-denied' })
  })
})
