import { describe, expect, it, vi } from 'vitest'
import { toastAdjustments, toastFailure, toastSuccess } from '@/lib/toasts'
import { ApiError } from '@/api/errors'

vi.mock('vue-sonner', () => ({
  toast: {
    message: vi.fn(),
    success: vi.fn(),
    error: vi.fn(),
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

  it('maps staff and profile outcomes and prefers ApiError messages on failure', () => {
    toastSuccess('invitation-sent')
    expect(toast.success).toHaveBeenCalledWith('Invitation sent.')
    toastFailure(new ApiError(409, 'VERSION_CONFLICT', 'Stale version.'), 'Unable to save.')
    expect(toast.error).toHaveBeenCalledWith('Stale version.')
    toastFailure(new Error('network'), 'Unable to update password.')
    expect(toast.error).toHaveBeenCalledWith('Unable to update password.')
  })
})
