import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('staff categories', () => {
  it('requires Manager+', () => {
    expect(requiredStaffRole('/staff/categories')).toBe('MANAGER')
  })
})
