import type { Me } from '@/api/types'

/** Read-only identity fields for Employee+ profile. Email is never editable. */
export function staffIdentityFields(me: Me): { email: string; role: Me['role'] } {
  return { email: me.email, role: me.role }
}

/** Staff must not call PATCH /me/email after invitation acceptance. */
export function staffCanEditEmail(): boolean {
  return false
}
