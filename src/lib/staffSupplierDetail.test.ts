import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('supplier detail', () => {
  it('is a staff supplier path', () => {
    expect(requiredStaffRole('/staff/suppliers/abc')).toBe('MANAGER')
  })
})
