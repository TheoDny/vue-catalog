import { emptyCopy } from '@/components/states'
import {
  linkableProducts,
  mergeSupplierProducts,
  supplierDetailKpis,
  supplierProductCategory,
  supplierProductId,
  supplierProductImageUrl,
  supplierProductVisibility,
  supplierStockWarn,
  supplierUpdatedCopy,
} from '@/lib/staff/supplier/staffSupplierDetail'
import { requiredStaffRole } from '@/router/guards'
import { describe, expect, it } from 'vitest'

describe('supplier detail', () => {
  it('is a staff supplier path', () => {
    expect(requiredStaffRole('/staff/suppliers/abc')).toBe('MANAGER')
  })

  it('uses empty copy for a supplier with no links', () => {
    expect(emptyCopy.supplierProducts.title).toBe('No products linked')
  })

  it('uses catalog image fields for the row thumbnail', () => {
    expect(supplierProductImageUrl({ primaryImageUrl: 'http://cdn/oat.png', imageUrl: 'http://cdn/old.png' })).toBe(
      'http://cdn/oat.png',
    )
    expect(supplierProductImageUrl({ imageUrl: 'http://cdn/old.png' })).toBe('http://cdn/old.png')
  })

  it('joins categoryPath arrays and formats slash paths', () => {
    expect(
      supplierProductCategory({
        categoryPath: [{ name: 'Grocery' }, { name: 'Drinks' }, { name: 'Plant-based' }],
      }),
    ).toBe('Grocery › Drinks › Plant-based')
    expect(supplierProductCategory({ categoryPath: 'Grocery / Drinks / Plant-based' })).toBe(
      'Grocery › Drinks › Plant-based',
    )
  })

  it('labels catalog visibility from published', () => {
    expect(supplierProductVisibility({ published: true })).toBe('visible in catalog')
    expect(supplierProductVisibility({ published: false })).toBe('hidden from catalog')
  })

  it('merges thin linked rows with catalog image and stock', () => {
    const merged = mergeSupplierProducts(
      [{ id: 'p1', sku: 'OAT-1L', name: 'Organic Oat Drink 1 L' }],
      [{ id: 'p1', primaryImageUrl: 'http://cdn/oat.png', stockQuantity: 24, published: true, categoryPath: 'Grocery / Drinks' }],
    )
    expect(supplierProductId(merged[0]!)).toBe('p1')
    expect(supplierProductImageUrl(merged[0]!)).toBe('http://cdn/oat.png')
    expect(merged[0]!.stockQuantity).toBe(24)
  })

  it('counts coverage KPIs from linked products', () => {
    const kpis = supplierDetailKpis([
      { published: true, stockQuantity: 24 },
      { published: true, stockQuantity: 18 },
      { published: false, stockQuantity: 6 },
    ])
    expect(kpis.map((item) => item.value)).toEqual([3, 48, 2, 1])
  })

  it('drops already-linked products from the picker', () => {
    expect(
      linkableProducts(
        [
          { id: 'p1', name: 'Oat' },
          { id: 'p2', name: 'Pasta' },
        ],
        ['p1'],
      ).map((row) => row.id),
    ).toEqual(['p2'])
  })

  it('warns on low exact stock and omits actor when the API has none', () => {
    expect(supplierStockWarn(6)).toBe(false)
    expect(supplierStockWarn(5)).toBe(true)
    expect(supplierUpdatedCopy({ updatedAt: '2026-10-11T14:28:00.000Z' })).toContain('Last updated')
    expect(supplierUpdatedCopy({})).toBe('')
  })
})
