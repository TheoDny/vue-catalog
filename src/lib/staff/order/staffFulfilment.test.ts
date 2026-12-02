import { describe, expect, it } from 'vitest'
import { staffOrderFulfilment, staffOrderHasAction } from './staffOrderDetail'

describe('staff fulfilment', () => {
  it('covers start-preparation dispatch and mark-delivered from actions', () => {
    expect(staffOrderFulfilment({ actions: ['START_PREPARATION'] }, 'a', 'PLACED')?.path).toBe(
      '/staff/orders/a/start-preparation',
    )
    expect(staffOrderFulfilment({ actions: ['DISPATCH'] }, 'a', 'PREPARING')?.path).toBe('/staff/orders/a/dispatch')
    expect(staffOrderFulfilment({ actions: ['MARK_DELIVERED'] }, 'a', 'SHIPPED')?.path).toBe(
      '/staff/orders/a/mark-delivered',
    )
    expect(staffOrderHasAction({ actions: ['DISPATCH'] }, 'START_PREPARATION')).toBe(false)
  })
})
