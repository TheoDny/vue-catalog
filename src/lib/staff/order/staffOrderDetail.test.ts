import { requiredStaffRole } from '@/router/guards'
import { describe, expect, it } from 'vitest'
import {
  formatStaffEur,
  staffOrderActions,
  staffOrderAddress,
  staffOrderCancelClosed,
  staffOrderContact,
  staffOrderFulfilment,
  staffOrderHasAction,
  staffOrderLifecycle,
  staffOrderLineViews,
  staffOrderPaymentLabel,
  staffOrderTimeline,
  staffOrderVatLabel,
} from './staffOrderDetail'

const preparing = {
  reference: 'MC-261012-048',
  status: 'PREPARING',
  shopperEmail: 'maya.laurent@example.com',
  actions: ['DISPATCH'],
  deliveryFee: 0,
  deliveryServiceLabel: 'Internal simulated delivery',
  totalHt: 96.67,
  totalVat: 19.33,
  totalTtc: 116,
  address: {
    fullName: 'Maya Laurent',
    line1: '18 Rue des Tisserands',
    city: 'Lyon',
    postalCode: '69002',
    country: 'France',
  },
  lines: [
    {
      name: 'Arden linen throw',
      sku: 'ARD-THROW',
      quantity: 1,
      unitHt: 62.5,
      vatPercentage: 20,
      lineHt: 62.5,
      lineVat: 12.5,
      lineTtc: 75,
    },
    {
      name: 'Noa stoneware mug',
      sku: 'NOA-MUG',
      quantity: 2,
      unitHt: 15,
      vatPercentage: 20,
      lineHt: 30,
      lineVat: 6,
      lineTtc: 36,
    },
  ],
  orderTimeline: [
    { status: 'PREORDER', at: '2026-10-12T09:38:00Z' },
    { status: 'PLACED', at: '2026-10-12T09:41:00Z' },
    { status: 'PREPARING', at: '2026-10-12T10:06:00Z' },
  ],
}

describe('staff order detail', () => {
  it('is an Employee+ staff path', () => {
    expect(requiredStaffRole('/staff/orders/abc')).toBe('EMPLOYEE')
  })

  it('renders buttons only from actions[] and never Pay', () => {
    expect(staffOrderActions(preparing)).toEqual(['DISPATCH'])
    expect(staffOrderHasAction(preparing, 'DISPATCH')).toBe(true)
    expect(staffOrderHasAction(preparing, 'CANCEL_PLACED')).toBe(false)
    expect(staffOrderHasAction(preparing, 'PAY')).toBe(false)
    expect(staffOrderFulfilment(preparing, 'id', 'PREPARING')?.cta).toBe('Dispatch')
    expect(staffOrderFulfilment({ ...preparing, actions: [] }, 'id', 'PREPARING')?.cta).toBe('Dispatch')
    expect(staffOrderFulfilment({ status: 'DELIVERED', actions: [] }, 'id', 'DELIVERED')).toBeNull()
  })

  it('formats frozen money, contact, and address as read-only snapshot copy', () => {
    expect(formatStaffEur(62.5)).toBe('EUR 62.50')
    expect(staffOrderContact(preparing)).toBe('Maya Laurent / maya.laurent@example.com')
    expect(staffOrderAddress(preparing)).toBe('18 Rue des Tisserands, 69002 Lyon, France')
    expect(staffOrderPaymentLabel('PREPARING')).toBe('Completed')
    expect(staffOrderVatLabel(preparing)).toBe('VAT 20%')
    expect(
      staffOrderLineViews({
        lines: [{ name: 'Throw', sku: 'ARD', quantity: 1, vatPercentage: 20, lineHt: 62.5, lineTtc: 75 }],
      })[0].vat,
    ).toBe('20% / EUR 12.50')
    expect(staffOrderLineViews(preparing)[0]).toEqual({
      name: 'Arden linen throw',
      brand: '',
      imageUrl: undefined,
      skuHint: 'SKU ARD-THROW / identity and name frozen',
      qtyUnitHt: '1 x EUR 62.50',
      vat: '20% / EUR 12.50',
      lineHt: 'EUR 62.50',
      lineTtc: 'EUR 75.00',
    })
  })

  it('builds the preparing timeline and closes cancellation after PREPARING', () => {
    const items = staffOrderTimeline(preparing, 'PREPARING')
    expect(items.map((item) => item.title)).toEqual([
      'PREORDER created',
      'Order placed',
      'Preparation started',
      'Awaiting dispatch',
    ])
    expect(items.at(-1)?.pending).toBe(true)
    expect(staffOrderLifecycle('PREPARING')).toEqual({
      current: 'PREPARING now',
      next: 'SHIPPED next',
      pending: 'DELIVERED (pending)',
    })
    expect(staffOrderCancelClosed('PREPARING')).toBe(true)
    expect(staffOrderCancelClosed('PLACED')).toBe(false)
  })
})
