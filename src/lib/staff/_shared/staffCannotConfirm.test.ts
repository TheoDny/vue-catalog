import { describe, expect, it } from 'vitest'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'

describe('canConfirmPreorder', () => {
  it('blocks Employee+ from confirming PREORDER', () => {
    expect(canConfirmPreorder(true, 2)).toBe(false)
    expect(canConfirmPreorder(false, 2)).toBe(true)
  })
})
