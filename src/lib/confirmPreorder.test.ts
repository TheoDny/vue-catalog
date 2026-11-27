import { describe, expect, it } from 'vitest'
import { canConfirmPreorder } from '@/lib/staffCannotConfirm'

describe('confirm PREORDER', () => {
  it('is disabled for Employee+', () => {
    expect(canConfirmPreorder(true, 1)).toBe(false)
  })
})
