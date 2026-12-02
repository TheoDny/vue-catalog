import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'
import { requiredStaffRole } from '@/router/guards'
import {
  defaultStaffAccount,
  filterStaffAccounts,
  isStaffRoleDowngrade,
  isStaffRoleLocked,
  isStaffRolePromotion,
  staffAccountName,
  staffRoleDowngradeCopy,
  staffRoleKpis,
  staffRoleTitle,
} from '@/lib/staff/role/staffRoles'

const rows = [
  { id: 'admin', firstName: 'Alex', lastName: 'Admin', email: 'alex@x.com', role: 'ADMIN', version: 0 },
  { id: 'maya', firstName: 'Maya', lastName: 'Chen', email: 'maya@x.com', role: 'MANAGER', version: 1 },
  { id: 'jonas', firstName: 'Jonas', lastName: 'Lind', email: 'jonas@x.com', role: 'EMPLOYEE', version: 1 },
]

describe('staff roles', () => {
  it('is Admin only', () => {
    expect(requiredStaffRole('/staff/roles')).toBe('ADMIN')
  })

  it('uses staff-roles empty copy', () => {
    expect(emptyCopy.staffRoles.title).toBe('No staff accounts')
    expect(emptyCopy.staffRolesFilter.title).toBe('No staff match')
  })

  it('filters the directory by name or email', () => {
    expect(filterStaffAccounts(rows, 'maya').map((row) => row.id)).toEqual(['maya'])
    expect(filterStaffAccounts(rows, 'JONAS@').map((row) => row.id)).toEqual(['jonas'])
  })

  it('locks self and Admin rows; Employee ↔ Manager is a downgrade or promotion', () => {
    expect(isStaffRoleLocked('admin', rows[0]!)).toBe(true)
    expect(isStaffRoleLocked('admin', rows[1]!)).toBe(false)
    expect(isStaffRoleDowngrade('MANAGER', 'EMPLOYEE')).toBe(true)
    expect(isStaffRolePromotion('EMPLOYEE', 'MANAGER')).toBe(true)
    expect(staffRoleDowngradeCopy(rows[1]!)).toContain('Maya will lose')
  })

  it('defaults the detail pane to the first togglable account', () => {
    expect(defaultStaffAccount(rows, 'admin')?.id).toBe('maya')
    expect(staffAccountName(rows[1]!)).toBe('Maya Chen')
    expect(staffRoleTitle('MANAGER')).toBe('Manager')
  })

  it('counts KPI tiles in mock order', () => {
    expect(staffRoleKpis(rows).map((item) => [item.label, item.value])).toEqual([
      ['TOTAL STAFF', 3],
      ['ADMINS', 1],
      ['MANAGERS', 1],
      ['EMPLOYEES', 1],
    ])
  })
})
