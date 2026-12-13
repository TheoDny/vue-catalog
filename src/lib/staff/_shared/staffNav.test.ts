import { describe, expect, it } from 'vitest'
import { canWriteStaffCatalog, visibleNav } from '@/lib/staff/_shared/staffNav'

describe('staff nav visibility', () => {
  it('Employee sees operations and products only', () => {
    const nav = visibleNav('EMPLOYEE')
    expect(nav.operations.map((i) => i.label)).toEqual(['Stock', 'Movements', 'Restocks', 'Sale orders'])
    expect(nav.catalog.map((i) => i.label)).toEqual([])
    expect(nav.admin).toEqual([])
  })

  it('Manager+ sees categories suppliers homepage invitations but not staff roles or VAT admin', () => {
    const nav = visibleNav('MANAGER')
    expect(nav.catalog.map((i) => i.label)).toEqual(['Categories', 'Suppliers', 'Homepage'])
    expect(nav.admin.map((i) => i.label)).toEqual(['Logs', 'Invitations'])
  })

  it('Admin sees the full Admin section', () => {
    expect(visibleNav('ADMIN').admin.map((i) => i.label)).toEqual(['Logs', 'Invitations', 'Staff roles', 'VAT'])
  })

  it('enables catalog writes for Manager and Admin only', () => {
    expect(canWriteStaffCatalog('EMPLOYEE')).toBe(false)
    expect(canWriteStaffCatalog('MANAGER')).toBe(true)
    expect(canWriteStaffCatalog(undefined)).toBe(false)
  })
})
