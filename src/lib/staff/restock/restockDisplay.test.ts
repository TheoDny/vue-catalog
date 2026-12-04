import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import {
  isRestockActionNeeded,
  isRestockSendConflict,
  isRestockTerminal,
  restockAttentionList,
  restockDecidedMeta,
  restockDecisionLabel,
  restockNextStep,
  restockOrderedUnits,
  restockProductMeta,
  restockRecentlyDecidedList,
  restockStatusClass,
  restockUnitsClass,
  restockVersion,
} from '@/lib/staff/restock/restockDisplay'

describe('restockDisplay', () => {
  it('classifies action-needed vs terminal statuses', () => {
    expect(isRestockActionNeeded('DRAFT')).toBe(true)
    expect(isRestockActionNeeded('SENT')).toBe(true)
    expect(isRestockTerminal('PARTIALLY_ACCEPTED')).toBe(true)
    expect(isRestockTerminal('DRAFT')).toBe(false)
  })

  it('uses blue SENT and amber partial badges', () => {
    expect(restockStatusClass('SENT')).toContain('text-[#185fa5]')
    expect(restockStatusClass('PARTIALLY_ACCEPTED')).toContain('text-[#a45d12]')
  })

  it('computes decision labels from unit totals', () => {
    expect(restockDecisionLabel(26, 26)).toBe('ACCEPTED')
    expect(restockDecisionLabel(26, 16)).toBe('PARTIALLY ACCEPTED')
    expect(restockDecisionLabel(26, 0)).toBe('REFUSED')
  })

  it('filters only Needs attention and keeps the five newest decided rows unfiltered', () => {
    const rows = [
      { id: '1', status: 'DRAFT', supplierId: 'a', updatedAt: '2026-10-12T21:18:00Z' },
      { id: '2', status: 'SENT', supplierId: 'b', updatedAt: '2026-10-11T15:32:00Z' },
      { id: '3', status: 'ACCEPTED', updatedAt: '2026-10-10T10:24:00Z' },
      { id: '4', status: 'PARTIALLY_ACCEPTED', updatedAt: '2026-10-09T16:45:00Z' },
      { id: '5', status: 'REFUSED', updatedAt: '2026-10-08T09:12:00Z' },
      { id: '6', status: 'ACCEPTED', updatedAt: '2026-10-07T09:00:00Z' },
      { id: '7', status: 'ACCEPTED', updatedAt: '2026-10-06T09:00:00Z' },
      { id: '8', status: 'REFUSED', updatedAt: '2026-10-01T09:00:00Z' },
    ]
    expect(restockAttentionList(rows, { q: '', statuses: [], suppliers: [] }).map((row) => row.id)).toEqual(['1', '2'])
    expect(restockAttentionList(rows, { q: '', statuses: ['SENT'], suppliers: [] }).map((row) => row.id)).toEqual(['2'])
    expect(restockAttentionList(rows, { q: '', statuses: [], suppliers: ['a'] }).map((row) => row.id)).toEqual(['1'])
    expect(restockRecentlyDecidedList(rows).map((row) => row.id)).toEqual(['3', '4', '5', '6', '7'])
  })

  it('formats decided row meta and accepted-units tone', () => {
    expect(restockDecidedMeta({ decidedByName: 'Alex Employee', decidedAt: '2026-10-10T10:24:00Z' })).toContain(
      'Decided by Alex Employee',
    )
    expect(restockUnitsClass('ACCEPTED')).toBe('text-primary')
    expect(restockUnitsClass('REFUSED')).toBe('text-destructive')
  })

  it('sums ordered units and returns list next-step copy', () => {
    expect(restockOrderedUnits([{ orderedQuantity: 12 }, { quantity: 8 }])).toBe(20)
    expect(restockNextStep('DRAFT')).toBe('Review lines, then send')
    expect(restockNextStep('SENT')).toBe('Record accepted quantities')
    expect(restockVersion({ version: 0 })).toBe(0)
    expect(restockVersion({})).toBe(0)
  })

  it('detects POST /send 409 CANCEL_NOT_ALLOWED', () => {
    expect(isRestockSendConflict(new ApiError(409, 'CANCEL_NOT_ALLOWED', 'No lines.'))).toBe(true)
    expect(isRestockSendConflict(new ApiError(409, 'VERSION_CONFLICT', 'Stale version.'))).toBe(false)
  })

  it('reads draft current stock from merged catalog rows, not thin supplier products', () => {
    expect(
      restockProductMeta(
        'p1',
        [{ id: 'p1', name: 'Oat', sku: 'OAT-1L' }],
        [{ productId: 'p1', name: 'Oat', sku: 'OAT-1L' }],
      ).stock,
    ).toBe(0)
    expect(
      restockProductMeta(
        'p1',
        [{ id: 'p1', name: 'Oat', sku: 'OAT-1L', stockQuantity: 24 }],
        [{ productId: 'p1', name: 'Oat', sku: 'OAT-1L' }],
      ).stock,
    ).toBe(24)
    expect(restockProductMeta('p1', [{ productId: 'p1', stock: 18 }], []).stock).toBe(18)
    expect(
      restockProductMeta(
        'p1',
        [{ id: 'p1', name: 'Oat', brand: 'Acre', primaryImageUrl: 'http://cdn/oat.png', stockQuantity: 24 }],
        [{ productId: 'p1', name: 'Oat', sku: 'OAT-1L' }],
      ),
    ).toMatchObject({
      brand: 'Acre',
      imageUrl: 'http://cdn/oat.png',
    })
  })
})
