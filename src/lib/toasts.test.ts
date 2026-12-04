import { describe, expect, it, vi } from 'vitest'
import { failureCopy, toastAdjustments, toastFailure, toastSuccess } from '@/lib/toasts'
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
    expect(toast.success).toHaveBeenCalledWith('Product published.', expect.objectContaining({ duration: 6000 }))
  })

  it('maps staff outcomes and explains failure reason plus next step', () => {
    toastSuccess('invitation-sent')
    expect(toast.success).toHaveBeenCalledWith(
      'Invitation sent.',
      expect.objectContaining({ description: 'The invitee has 7 days to set a password and join.' }),
    )
    toastFailure(new ApiError(409, 'VERSION_CONFLICT', 'Stale version.'), 'Unable to save.')
    expect(toast.error).toHaveBeenCalledWith(
      'Unable to save.',
      expect.objectContaining({
        description: 'This record changed since you opened it. Refresh, then submit again.',
        duration: 8000,
      }),
    )
    toastFailure(new Error('network'), 'Unable to update password.')
    expect(toast.error).toHaveBeenCalledWith(
      'Unable to update password.',
      expect.objectContaining({
        description: 'The request could not be completed. Wait a moment, then try again. If it keeps failing, refresh the page.',
      }),
    )
  })

  it('maps known API codes to reason and recovery', () => {
    expect(failureCopy(new ApiError(409, 'CURRENT_SESSION', 'no'))).toEqual({
      reason: 'This is the session you are using now.',
      next: 'Use Log out in the header to end it.',
    })
    expect(failureCopy(new ApiError(400, 'VALIDATION', 'Name is required.')).reason).toBe('Name is required.')
  })
})
