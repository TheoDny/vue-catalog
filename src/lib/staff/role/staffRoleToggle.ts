/** Admin may toggle Employee ↔ Manager; never self, never Admin rows. */
export function canToggleStaffRole(actorId: string, accountId: string, role: string): boolean {
  const value = role.toUpperCase()
  if (accountId === actorId) return false
  if (value === 'ADMIN' || value === 'CUSTOMER') return false
  return value === 'EMPLOYEE' || value === 'MANAGER'
}

/** Manager invitations cannot target Manager; Admin can. Never Admin. */
export function invitationRoles(actorRole: string): Array<'EMPLOYEE' | 'MANAGER'> {
  return actorRole === 'ADMIN' ? ['EMPLOYEE', 'MANAGER'] : ['EMPLOYEE']
}
