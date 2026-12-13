import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'
import { requiredStaffRole } from '@/router/guards'
import {
  SUPPLIER_PREVIEW_LIMIT,
  enrichSupplierListRow,
  filterSuppliers,
  supplierCategoriesFromProducts,
  supplierCategoryHint,
  supplierCoverageKpis,
  supplierCreateValid,
  supplierInitials,
  supplierProductCount,
  unassignedProductNames,
} from '@/lib/staff/supplier/staffSuppliers'

const rows = [
  { id: 'a', name: 'Roam Coffee Works', description: 'Cafe supplies', productCount: 8, categories: ['Beverages', 'Equipment'] },
  { id: 'b', name: 'Nordic Pantry Wholesale', description: 'Pantry staples', linkedProductCount: 18 },
  { id: 'c', name: 'Harbor Fresh Produce', description: 'Seasonal fruit', productCount: 12 },
]

describe('suppliers', () => {
  it('requires Manager+ to manage suppliers', () => {
    expect(requiredStaffRole('/staff/suppliers')).toBe('MANAGER')
  })

  it('uses supplier empty copy', () => {
    expect(emptyCopy.suppliers.title).toBe('No suppliers yet')
    expect(emptyCopy.suppliersFilter.title).toBe('No suppliers match')
  })

  it('builds two-letter initials from the name', () => {
    expect(supplierInitials('Nordic Pantry Wholesale')).toBe('NP')
    expect(supplierInitials('MyCatalog')).toBe('MY')
  })

  it('reads product counts from aliases', () => {
    expect(supplierProductCount(rows[1]!)).toBe(18)
    expect(supplierProductCount({ products: [{ id: '1' }, { id: '2' }] })).toBe(2)
  })

  it('overlays detail description and product list onto a thin list row', () => {
    const enriched = enrichSupplierListRow(
      { id: 'b', name: 'Nordic Pantry Wholesale', updatedAt: '2026-10-11' },
      { id: 'b', name: 'Nordic Pantry Wholesale', description: 'Primary partner', products: [{ id: 'p1' }, { id: 'p2' }] },
    )
    expect(enriched.description).toBe('Primary partner')
    expect(supplierProductCount(enriched)).toBe(2)
  })

  it('joins category names for the card hint', () => {
    expect(supplierCategoryHint(rows[0]!)).toBe('Beverages  -  Equipment')
  })

  it('takes unique leaf categories from linked products', () => {
    expect(
      supplierCategoriesFromProducts([
        { categoryPath: 'Audio › Headphones › Over-ear' },
        { categoryPath: 'Audio › Headphones › Over-ear' },
        { categoryPath: 'Audio › Speakers › Bookshelf' },
      ]),
    ).toBe('Over-ear  -  Bookshelf')
  })

  it('filters by name and sorts by linked products', () => {
    expect(filterSuppliers(rows).map((row) => row.id)).toEqual(['b', 'c', 'a'])
    expect(filterSuppliers(rows, 'coffee').map((row) => row.name)).toEqual(['Roam Coffee Works'])
  })

  it('repeats unassigned count on NO SUPPLIER and NEEDS ATTENTION', () => {
    const kpis = supplierCoverageKpis({ supplierCount: 6, linkedProductCount: 48, unassignedCount: 3 })
    expect(kpis.map((item) => item.value)).toEqual([6, 48, 3, 3])
    expect(kpis[2]?.label).toBe('NO SUPPLIER')
    expect(kpis[3]?.label).toBe('NEEDS ATTENTION')
  })

  it('lists unassigned product names for the footer', () => {
    expect(unassignedProductNames([{ name: 'Citrus Dish Soap' }, { name: 'Oat Bar - Cocoa' }])).toEqual([
      'Citrus Dish Soap',
      'Oat Bar - Cocoa',
    ])
  })

  it('requires a unique-length name and description 1–2000', () => {
    expect(supplierCreateValid('Nordic', 'Primary partner')).toBe(true)
    expect(supplierCreateValid(' ', 'x')).toBe(false)
    expect(supplierCreateValid('Nordic', '')).toBe(false)
    expect(supplierCreateValid('Nordic', 'x'.repeat(2001))).toBe(false)
  })

  it('previews four supplier cards before View all', () => {
    expect(SUPPLIER_PREVIEW_LIMIT).toBe(4)
  })
})
