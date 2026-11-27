import type { CartAdjustment } from '@/api/types'
import { toastAdjustments } from '@/lib/toasts'

/** Sonner after POST /cart/merge or login/register guestCart merge. */
export function notifyCartMerge(adjustments: CartAdjustment[]): void {
  toastAdjustments(adjustments)
}
