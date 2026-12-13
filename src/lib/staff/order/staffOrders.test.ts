import { requiredStaffRole } from '@/router/guards'
import { describe, expect, it } from 'vitest'
import { filterStaffOrders, staffOrdersQuery } from '@/lib/staff/order/staffOrders'

describe('staff orders', () => {
  it('is available to Employee+', () => {
    expect(requiredStaffRole('/staff/orders')).toBe('EMPLOYEE')
  })

  it('builds q, status, and page and omits delivery filters', () => {
    expect(staffOrdersQuery({ q: 'MC-26', status: 'PLACED', page: 2 })).toBe('?q=MC-26&status=PLACED&page=2')
    expect(staffOrdersQuery({})).toBe('?page=1')
    expect(staffOrdersQuery({ q: '  ', status: '' })).toBe('?page=1')
  })

  it('filters by search, status, and delivery without dropping PREORDER', () => {
    const rows = [
      { id: '1', reference: 'MC-1', email: 'maya@example.com', status: 'PREORDER', deliveryStatus: '' },
      { id: '2', reference: 'MC-2', customerEmail: 'oliver@example.com', status: 'PLACED', deliveryStatus: 'PENDING' },
      { id: '3', reference: 'MC-3', email: 'sophia@example.com', status: 'SHIPPED', deliveryStatus: 'IN_TRANSIT' },
    ]
    expect(filterStaffOrders(rows, { q: '', statuses: [], deliveries: [] }).map((row) => row.id)).toEqual(['1', '2', '3'])
    expect(filterStaffOrders(rows, { q: 'maya', statuses: [], deliveries: [] }).map((row) => row.id)).toEqual(['1'])
    expect(filterStaffOrders(rows, { q: '', statuses: ['PREORDER', 'PLACED'], deliveries: [] }).map((row) => row.id)).toEqual([
      '1',
      '2',
    ])
    expect(filterStaffOrders(rows, { q: '', statuses: [], deliveries: ['IN_TRANSIT'] }).map((row) => row.id)).toEqual(['3'])
  })
})
