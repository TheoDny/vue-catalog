import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('staff order detail', () => {
  it('is an Employee+ staff path', () => {
    expect(requiredStaffRole('/staff/orders/abc')).toBe('EMPLOYEE')
  })
})
