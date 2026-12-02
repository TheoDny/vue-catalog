import { describe, expect, it } from 'vitest'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'

describe('order pay', () => {
  it('hides pay for Employee+', () => {
    expect(canConfirmPreorder(true, 1)).toBe(false)
  })
})
