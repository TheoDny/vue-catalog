import { describe, expect, it } from 'vitest'
import { confirmLineIssues } from '@/lib/checkout/confirmRevalidate'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'

describe('confirm PREORDER', () => {
  it('is disabled for Employee+', () => {
    expect(canConfirmPreorder(true, 1)).toBe(false)
  })

  it('does not send when revalidate drops a selected line', () => {
    const issues = confirmLineIssues([{ productId: 'a', quantity: 1 }], {
      itemCount: 0,
      lines: [],
    })
    expect(issues.length).toBeGreaterThan(0)
  })
})
