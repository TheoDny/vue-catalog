import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('staff roles', () => {
  it('is Admin only', () => {
    expect(requiredStaffRole('/staff/roles')).toBe('ADMIN')
  })
})
