import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'
import { requiredStaffRole } from '@/router/guards'
import {
  filterVatRates,
  formatVatPercent,
  vatCircleClass,
  vatCounts,
  vatIsInUse,
  vatRowClass,
  vatRulesLabel,
  vatUsagePrimary,
} from '@/lib/staff/vat/staffVat'

const rows = [
  { id: '1', name: 'Standard', percentage: 20, active: true, productCount: 248, orderLineCount: 1846, inUse: true },
  { id: '2', name: 'Intermediate', percentage: 10, active: true, productCount: 63, orderLineCount: 391, inUse: true },
  { id: '3', name: 'Reduced', percentage: 5.5, active: false, productCount: 18, orderLineCount: 126, inUse: true },
  { id: '4', name: 'Special', percentage: 2.1, active: true, productCount: 0, orderLineCount: 0, inUse: false },
]

describe('VAT admin', () => {
  it('requires Admin on /staff/vat', () => {
    expect(requiredStaffRole('/staff/vat')).toBe('ADMIN')
  })

  it('uses VAT empty copy', () => {
    expect(emptyCopy.vatRates.title).toBe('No VAT rates yet')
    expect(emptyCopy.vatRatesFilter.title).toBe('No VAT rates match')
  })

  it('formats percentages without trailing zeros', () => {
    expect(formatVatPercent(20)).toBe('20%')
    expect(formatVatPercent(5.5)).toBe('5.5%')
    expect(formatVatPercent(2.1)).toBe('2.1%')
  })

  it('counts total, active, inactive, and protected rates', () => {
    expect(vatCounts(rows)).toEqual({ total: 4, active: 3, inactive: 1, protected: 3 })
  })

  it('treats product or order-line usage as in-use even without inUse', () => {
    expect(vatIsInUse({ id: 'x', productCount: 1 })).toBe(true)
    expect(vatIsInUse({ id: 'y', orderLineCount: 2 })).toBe(true)
    expect(vatIsInUse({ id: 'z', productCount: 0, orderLineCount: 0 })).toBe(false)
  })

  it('filters by search, status, and usage then sorts by percentage descending', () => {
    expect(filterVatRates(rows).map((row) => row.id)).toEqual(['1', '2', '3', '4'])
    expect(filterVatRates(rows, { q: '5.5' }).map((row) => row.id)).toEqual(['3'])
    expect(filterVatRates(rows, { status: 'inactive' }).map((row) => row.id)).toEqual(['3'])
    expect(filterVatRates(rows, { usage: 'unused' }).map((row) => row.id)).toEqual(['4'])
    expect(filterVatRates(rows, { q: 'standard', sort: 'name' }).map((row) => row.name)).toEqual(['Standard'])
  })

  it('uses locked rules and usage copy from the desktop mock', () => {
    expect(vatRulesLabel(rows[0])).toBe('LOCKED 20%')
    expect(vatRulesLabel(rows[3])).toBe('EDITABLE')
    expect(vatUsagePrimary(rows[3])).toBe('Not in use')
    expect(vatUsagePrimary(rows[0])).toBe('248 products')
  })

  it('mutes inactive circles and highlights unused rows', () => {
    expect(vatCircleClass(rows[2], 0)).toContain('bg-[#ecefed]')
    expect(vatCircleClass(rows[0], 0)).toContain('bg-[#d9eee6]')
    expect(vatRowClass(rows[3], 3)).toContain('border-[#b8d9cb]')
  })
})
