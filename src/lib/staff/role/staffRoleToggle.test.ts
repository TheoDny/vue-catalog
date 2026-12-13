import { describe, expect, it } from 'vitest'
import { canToggleStaffRole, invitationRoles } from './staffRoleToggle'

describe('staff role toggle', () => {
  it('blocks self, Admin rows, and Admin target', () => {
    expect(canToggleStaffRole('me', 'me', 'EMPLOYEE')).toBe(false)
    expect(canToggleStaffRole('me', 'other', 'ADMIN')).toBe(false)
    expect(canToggleStaffRole('me', 'other', 'MANAGER')).toBe(true)
  })
})

describe('invitation roles', () => {
  it('hides Manager for a Manager caller', () => {
    expect(invitationRoles('MANAGER')).toEqual(['EMPLOYEE'])
    expect(invitationRoles('ADMIN')).toEqual(['EMPLOYEE', 'MANAGER'])
  })
})
