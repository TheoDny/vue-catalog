import type { AccountRole } from '@/api/types'
import { canSee } from '@/lib/staff/_shared/staffNav'
import { useSessionStore } from '@/stores/session'
import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router'

export function requiredStaffRole(path: string): AccountRole | null {
  if (!path.startsWith('/staff')) return null
  if (path.startsWith('/staff/roles') || path.startsWith('/staff/vat')) {
    return 'ADMIN'
  }
  if (
    path.startsWith('/staff/categories') ||
    path.startsWith('/staff/suppliers') ||
    path.startsWith('/staff/homepage') ||
    path.startsWith('/staff/invitations') ||
    path.startsWith('/staff/logs')
  ) {
    return 'MANAGER'
  }
  return 'EMPLOYEE'
}

export function isCustomerAccountPath(path: string): boolean {
  return path === '/account' || path.startsWith('/account/')
}

/** Global before-each guard. Returns a redirect location, or nothing to continue. */
export async function staffGuard(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  session = useSessionStore(),
): Promise<void | RouteLocationRaw> {
  if (!session.loaded) {
    await session.loadUntilReady()
  }
  if (isCustomerAccountPath(to.path)) {
    if (session.isGuest) {
      return { path: '/login', query: { redirect: to.fullPath } }
    }
    if (!session.isCustomer) {
      return { name: 'access-denied' }
    }
    return
  }
  const minRole = requiredStaffRole(to.path)
  if (!minRole) {
    return
  }
  if (session.isGuest) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (!session.me || !canSee(session.me.role, minRole)) {
    return { name: 'access-denied' }
  }
}
