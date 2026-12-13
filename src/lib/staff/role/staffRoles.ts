import { StaffKpiItem } from '@/components/staff/StaffKpiGrid.vue'
import { staffInitials } from '@/lib/staff/profile/staffProfile'
import { staffCountBy, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { canToggleStaffRole } from '@/lib/staff/role/staffRoleToggle'

const AVATAR_TONES = [
  'bg-primary text-primary-foreground',
  'bg-[#ede6fa] text-[#674985]',
  'bg-[#fff1d7] text-[#a45d12]',
  'bg-[#e8f0ff] text-[#185fa5]',
] as const

export type StaffToggleRole = 'EMPLOYEE' | 'MANAGER'

/** Display name from first + last, falling back to email. */
export function staffAccountName(row: StaffRow): string {
  const name = `${staffStr(row, 'firstName', '')} ${staffStr(row, 'lastName', '')}`.trim()
  return name || staffStr(row, 'email', 'Staff')
}

/** Client-side directory filter: name or email. */
export function filterStaffAccounts(rows: StaffRow[], q: string): StaffRow[] {
  const term = q.trim().toLowerCase()
  if (!term) return rows
  return rows.filter((row) => {
    const haystack = `${staffAccountName(row)} ${staffStr(row, 'email')}`.toLowerCase()
    return haystack.includes(term)
  })
}

/** KPI tiles for `admin-roles-desktop.html` (StaffKpiGrid). */
export function staffRoleKpis(rows: StaffRow[]) : StaffKpiItem[] {
  return [
    { label: 'TOTAL STAFF', 
      value: rows.length,
      hint: 'active accounts',
      dotClass: 'bg-primary',
      bgClass: 'bg-primary/10'
    },
    {
      label: 'ADMINS',
      value: staffCountBy(rows, 'role', 'ADMIN'),
      hint: 'protected role',
      dotClass: 'bg-[#475389]',
      bgClass: 'bg-[#475389]/10'
    },
    {
      label: 'MANAGERS',
      value: staffCountBy(rows, 'role', 'MANAGER'),
      hint: 'elevated access',
      dotClass: 'bg-primary',
      bgClass: 'bg-primary/10'
    },
    {
      label: 'EMPLOYEES',
      value: staffCountBy(rows, 'role', 'EMPLOYEE'),
      hint: 'operational access',
      dotClass: 'bg-[#64748b]',
      bgClass: 'bg-[#64748b]/10'
    },
  ]
}

export function staffRoleBadgeClass(role: string): string {
  const value = role.toUpperCase()
  if (value === 'ADMIN') return 'bg-[#e8ecf8] text-[#475389]'
  if (value === 'MANAGER') return 'bg-soft text-primary'
  return 'bg-muted text-muted-foreground'
}

export function staffRoleTitle(role: string): string {
  const value = role.toUpperCase()
  if (value === 'ADMIN') return 'Admin'
  if (value === 'MANAGER') return 'Manager'
  if (value === 'EMPLOYEE') return 'Employee'
  return role
}

export function staffAccountInitials(row: StaffRow): string {
  const fromNames = staffInitials(staffStr(row, 'firstName', ''), staffStr(row, 'lastName', ''))
  if (fromNames !== '?') return fromNames
  const email = staffStr(row, 'email', '')
  const local = email.split('@')[0] ?? ''
  return local.slice(0, 2).toUpperCase() || '?'
}

export function staffAccountAvatarClass(row: StaffRow): string {
  const email = staffStr(row, 'email')
  let hash = 0
  for (const ch of email) hash += ch.charCodeAt(0)
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? AVATAR_TONES[0]
}

export function isStaffRoleLocked(actorId: string, row: StaffRow): boolean {
  return !canToggleStaffRole(actorId, staffStr(row, 'id'), staffStr(row, 'role'))
}

export function isStaffRoleDowngrade(current: string, next: string): boolean {
  return current.toUpperCase() === 'MANAGER' && next.toUpperCase() === 'EMPLOYEE'
}

export function isStaffRolePromotion(current: string, next: string): boolean {
  return current.toUpperCase() === 'EMPLOYEE' && next.toUpperCase() === 'MANAGER'
}

export function staffRoleDowngradeCopy(row: StaffRow): string {
  const first = staffStr(row, 'firstName', '').trim() || 'This person'
  return `${first} will lose supplier, category, homepage, and team administration access.`
}

export function staffRoleUnderstandCopy(row: StaffRow): string {
  const first = staffStr(row, 'firstName', '').trim() || 'this person'
  return `I understand this changes ${first}'s permissions`
}

/** Prefer the first Employee/Manager the admin can edit; otherwise the first row. */
export function defaultStaffAccount(rows: StaffRow[], actorId: string): StaffRow | undefined {
  return rows.find((row) => !isStaffRoleLocked(actorId, row)) ?? rows[0]
}
