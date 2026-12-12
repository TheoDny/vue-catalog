import type { AccountRole } from '@/api/types'

export interface StaffNavItem {
  label: string
  to: string
  minRole: AccountRole
}

export const staffNav = {
  operations: [
    { label: 'Stock', to: '/staff/stock', minRole: 'EMPLOYEE' },
    { label: 'Movements', to: '/staff/movements', minRole: 'EMPLOYEE' },
    { label: 'Restocks', to: '/staff/restocks', minRole: 'EMPLOYEE' },
    { label: 'Sale orders', to: '/staff/orders', minRole: 'EMPLOYEE' },
  ],
  catalog: [
    { label: 'Categories', to: '/staff/categories', minRole: 'MANAGER' },
    { label: 'Suppliers', to: '/staff/suppliers', minRole: 'MANAGER' },
    { label: 'Homepage', to: '/staff/homepage', minRole: 'MANAGER' },
  ],
  admin: [
    { label: 'Logs', to: '/staff/logs', minRole: 'MANAGER' },
    { label: 'Invitations', to: '/staff/invitations', minRole: 'MANAGER' },
    { label: 'Staff roles', to: '/staff/roles', minRole: 'ADMIN' },
    { label: 'VAT', to: '/staff/vat', minRole: 'ADMIN' },
  ],
} as const satisfies Record<string, StaffNavItem[]>

const rank: Record<AccountRole, number> = {
  CUSTOMER: 0,
  EMPLOYEE: 1,
  MANAGER: 2,
  ADMIN: 3,
}

export function canSee(role: AccountRole, minRole: AccountRole): boolean {
  return rank[role] >= rank[minRole]
}

/** Manager+ catalog writes (categories, suppliers, product-supplier links). */
export function canWriteStaffCatalog(role: AccountRole | null | undefined): boolean {
  return role === 'MANAGER' || role === 'ADMIN'
}

export function visibleNav(role: AccountRole) {
  const filter = (items: readonly StaffNavItem[]) => items.filter((item) => canSee(role, item.minRole))
  return {
    operations: filter(staffNav.operations),
    catalog: filter(staffNav.catalog),
    admin: filter(staffNav.admin),
  }
}
