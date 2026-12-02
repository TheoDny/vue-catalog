import type { CartResponse } from '@/api/cart'
import type { CartAdjustment, GuestCartLine } from '@/api/types'

const COPY: Record<CartAdjustment['type'] | 'MISSING', string> = {
  CAPPED: 'Quantity was capped to available stock.',
  REMOVED_HIDDEN: 'A hidden product was removed from your cart.',
  REMOVED_UNAVAILABLE: 'An unavailable product was removed from your cart.',
  MISSING: 'A selected product is no longer available.',
}

export interface ConfirmLineIssue {
  productId: string
  type: CartAdjustment['type'] | 'MISSING'
  message: string
}

/** Compare requested confirm lines to a freshly revalidated cart. Any mismatch blocks confirm. */
export function confirmLineIssues(requested: GuestCartLine[], validated: CartResponse): ConfirmLineIssue[] {
  const live = new Map(validated.lines.map((line) => [line.productId, line]))
  const adjustments = new Map((validated.adjustments ?? []).map((item) => [item.productId, item]))
  const issues: ConfirmLineIssue[] = []

  for (const line of requested) {
    const adj = adjustments.get(line.productId)
    const current = live.get(line.productId)
    if (!current || current.quantity <= 0) {
      const type = adj?.type === 'CAPPED' ? 'MISSING' : (adj?.type ?? 'MISSING')
      issues.push({ productId: line.productId, type, message: COPY[type] })
      continue
    }
    if (current.quantity < line.quantity || adj?.type === 'CAPPED') {
      issues.push({ productId: line.productId, type: 'CAPPED', message: COPY.CAPPED })
    }
  }

  return issues
}

export function confirmBlockedCopy(issues: ConfirmLineIssue[]): string {
  return [...new Set(issues.map((item) => item.message))].join(' ')
}
