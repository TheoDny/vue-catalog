import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import type { AccountRole } from '@/api/types'
import { canSee } from '@/lib/staffNav'
import { useSessionStore } from '@/stores/session'

export function requiredStaffRole(path: string): AccountRole | null {
  if (!path.startsWith('/staff')) return null
  if (
    path.startsWith('/staff/roles') ||
    path.startsWith('/staff/vat')
  ) {
    return 'ADMIN'
  }
  if (
    path.startsWith('/staff/categories') ||
    path.startsWith('/staff/suppliers') ||
    path.startsWith('/staff/homepage') ||
    path.startsWith('/staff/invitations')
  ) {
    return 'MANAGER'
  }
  return 'EMPLOYEE'
}

export async function staffGuard(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
  session = useSessionStore(),
): Promise<void> {
  const minRole = requiredStaffRole(to.path)
  if (!minRole) {
    next()
    return
  }
  if (!session.loaded) {
    await session.load()
  }
  if (session.isGuest) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }
  if (!session.me || !canSee(session.me.role, minRole)) {
    next({ name: 'access-denied' })
    return
  }
  next()
}
