import { ApiError } from '@/api/errors'
import type { Me } from '@/api/types'

/** Read-only identity fields for Employee+ profile. Email is never editable. */
export function staffIdentityFields(me: Me): { email: string; role: Me['role'] } {
  return { email: me.email, role: me.role }
}

/** Staff must not call PATCH /me/email after invitation acceptance. */
export function staffCanEditEmail(): boolean {
  return false
}

/** Body for `PATCH /me` — always includes optimistic-lock `version`. */
export function staffNamePatch(me: Me, firstName: string, lastName: string): {
  firstName: string
  lastName: string
  version: number
} {
  return { firstName, lastName, version: me.version }
}

/** True when names should be reloaded from GET /me after a stale write. */
export function shouldReloadMeOnConflict(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'VERSION_CONFLICT'
}
