import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('staff orders', () => {
  it('is available to Employee+', () => {
    expect(requiredStaffRole('/staff/orders')).toBe('EMPLOYEE')
  })
})
