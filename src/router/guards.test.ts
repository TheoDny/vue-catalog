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
    await expect(
      staffGuard(
        { path: '/staff/stock', fullPath: '/staff/stock' } as never,
        {} as never,
        { loaded: true, isGuest: true, me: null, load: vi.fn() } as never,
      ),
    ).resolves.toEqual({ path: '/login', query: { redirect: '/staff/stock' } })
  })

  it('sends Customer /staff/* to access-denied without staff payload', async () => {
    await expect(
      staffGuard(
        { path: '/staff/stock', fullPath: '/staff/stock' } as never,
        {} as never,
        { loaded: true, isGuest: false, me: me('CUSTOMER'), load: vi.fn() } as never,
      ),
    ).resolves.toEqual({ name: 'access-denied' })
  })

  it('sends Guest /account to login', async () => {
    await expect(
      staffGuard(
        { path: '/account', fullPath: '/account' } as never,
        {} as never,
        { loaded: true, isGuest: true, isCustomer: false, me: null, load: vi.fn() } as never,
      ),
    ).resolves.toEqual({ path: '/login', query: { redirect: '/account' } })
  })

  it('sends staff /account to access-denied', async () => {
    await expect(
      staffGuard(
        { path: '/account/orders', fullPath: '/account/orders' } as never,
        {} as never,
        { loaded: true, isGuest: false, isCustomer: false, me: me('EMPLOYEE'), load: vi.fn() } as never,
      ),
    ).resolves.toEqual({ name: 'access-denied' })
  })

  it('waits for loadUntilReady when the session is not loaded yet', async () => {
    const loadUntilReady = vi.fn().mockResolvedValue(undefined)
    await expect(
      staffGuard(
        { path: '/', fullPath: '/' } as never,
        {} as never,
        {
          loaded: false,
          isGuest: false,
          isCustomer: false,
          me: null,
          loadUntilReady,
        } as never,
      ),
    ).resolves.toBeUndefined()
    expect(loadUntilReady).toHaveBeenCalledTimes(1)
  })

  it('sends Employee on a Manager route to 403', async () => {
    expect(requiredStaffRole('/staff/logs')).toBe('MANAGER')
    expect(requiredStaffRole('/staff/categories')).toBe('MANAGER')
    await expect(
      staffGuard(
        { path: '/staff/categories', fullPath: '/staff/categories' } as never,
        {} as never,
        { loaded: true, isGuest: false, me: me('EMPLOYEE'), load: vi.fn() } as never,
      ),
    ).resolves.toEqual({ name: 'access-denied' })
  })
})
