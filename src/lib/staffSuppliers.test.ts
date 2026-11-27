import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('suppliers', () => {
  it('requires Manager+ to manage suppliers', () => {
    expect(requiredStaffRole('/staff/suppliers')).toBe('MANAGER')
  })
})
