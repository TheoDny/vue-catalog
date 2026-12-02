import { describe, expect, it } from 'vitest'
import { confirmBlockedCopy, confirmLineIssues } from './confirmRevalidate'

const cart = (
  lines: { productId: string; quantity: number }[],
  adjustments: { productId: string; type: 'CAPPED' | 'REMOVED_HIDDEN' | 'REMOVED_UNAVAILABLE'; requestedQuantity: number; resultingQuantity: number }[] = [],
) => ({
  itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
  lines: lines.map((line) => ({ ...line, name: line.productId })),
  adjustments,
})

describe('confirmLineIssues', () => {
  it('is empty when requested lines still match', () => {
    expect(confirmLineIssues([{ productId: 'a', quantity: 2 }], cart([{ productId: 'a', quantity: 2 }]))).toEqual([])
  })

  it('blocks when a selected line disappeared', () => {
    const issues = confirmLineIssues([{ productId: 'gone', quantity: 1 }], cart([], [{
      productId: 'gone',
      type: 'REMOVED_HIDDEN',
      requestedQuantity: 1,
      resultingQuantity: 0,
    }]))
    expect(issues[0]?.type).toBe('REMOVED_HIDDEN')
    expect(confirmBlockedCopy(issues)).toContain('hidden')
  })

  it('blocks when quantity was capped', () => {
    const issues = confirmLineIssues([{ productId: 'a', quantity: 4 }], cart([{ productId: 'a', quantity: 2 }], [{
      productId: 'a',
      type: 'CAPPED',
      requestedQuantity: 4,
      resultingQuantity: 2,
    }]))
    expect(issues[0]?.type).toBe('CAPPED')
  })
})
