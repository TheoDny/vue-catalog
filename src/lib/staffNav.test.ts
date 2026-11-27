import { describe, expect, it } from 'vitest'
import { visibleNav } from '@/lib/staffNav'

describe('staff nav visibility', () => {
  it('Employee sees operations and products only', () => {
    const nav = visibleNav('EMPLOYEE')
    expect(nav.operations.map((i) => i.label)).toEqual(['Stock', 'Restocks', 'Sale orders'])
    expect(nav.catalog.map((i) => i.label)).toEqual(['Products'])
    expect(nav.admin).toEqual([])
  })

  it('Manager+ sees categories suppliers homepage invitations but not staff roles or VAT admin', () => {
    const nav = visibleNav('MANAGER')
    expect(nav.catalog.map((i) => i.label)).toEqual(['Products', 'Categories', 'Suppliers', 'Homepage'])
    expect(nav.admin.map((i) => i.label)).toEqual(['Invitations'])
  })

  it('Admin sees the full Admin section', () => {
    expect(visibleNav('ADMIN').admin.map((i) => i.label)).toEqual(['Invitations', 'Staff roles', 'VAT'])
  })
})
