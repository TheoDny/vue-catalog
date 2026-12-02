import { describe, expect, it, vi } from 'vitest'
import { notifyCartMerge } from '@/lib/cart/cartMerge'

vi.mock('@/lib/toasts', () => ({
  toastAdjustments: vi.fn(),
}))

import { toastAdjustments } from '@/lib/toasts'

describe('notifyCartMerge', () => {
  it('toasts after merge adjustments', () => {
    notifyCartMerge([
      { productId: '1', type: 'CAPPED', requestedQuantity: 3, resultingQuantity: 1 },
    ])
    expect(toastAdjustments).toHaveBeenCalled()
  })
})
