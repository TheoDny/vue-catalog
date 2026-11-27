import type { Me } from '@/api/types'

/**
 * Post-login destination: Employee+ → staff stock; Customer `redirect` query or catalog.
 */
export function postLoginPath(me: Me, redirect: string | null | undefined): string {
  if (me.role === 'EMPLOYEE' || me.role === 'MANAGER' || me.role === 'ADMIN') {
    return '/staff/stock'
  }
  if (redirect && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect
  }
  return '/catalog'
}
