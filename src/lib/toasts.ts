import { toast } from 'vue-sonner'
import type { CartAdjustment } from '@/api/types'

const adjustmentCopy: Record<CartAdjustment['type'], string> = {
  CAPPED: 'Quantity was capped to available stock.',
  REMOVED_HIDDEN: 'A hidden product was removed from your cart.',
  REMOVED_UNAVAILABLE: 'An unavailable product was removed from your cart.',
}

/**
 * Map cart merge/cap adjustments and success events to Sonner toasts.
 */
export function toastAdjustments(adjustments: CartAdjustment[]): void {
  for (const item of adjustments) {
    toast.message(adjustmentCopy[item.type])
  }
}

export function toastSuccess(kind: 'saved' | 'published' | 'restock-accepted' | 'role-changed' | 'session-revoked'): void {
  const copy = {
    saved: 'Saved.',
    published: 'Product published.',
    'restock-accepted': 'Restock accepted.',
    'role-changed': 'Role updated.',
    'session-revoked': 'Session revoked.',
  } as const
  toast.success(copy[kind])
}
