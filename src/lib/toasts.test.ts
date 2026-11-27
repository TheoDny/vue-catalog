import { describe, expect, it, vi } from 'vitest'
import { toastAdjustments, toastSuccess } from '@/lib/toasts'

vi.mock('vue-sonner', () => ({
  toast: {
    message: vi.fn(),
    success: vi.fn(),
  },
}))

import { toast } from 'vue-sonner'

describe('toast helpers', () => {
  it('maps known adjustment types to Sonner calls', () => {
    toastAdjustments([
      {
        productId: '1',
        type: 'CAPPED',
        requestedQuantity: 4,
        resultingQuantity: 2,
      },
    ])
    expect(toast.message).toHaveBeenCalledWith('Quantity was capped to available stock.')
    toastSuccess('published')
    expect(toast.success).toHaveBeenCalledWith('Product published.')
  })
})
