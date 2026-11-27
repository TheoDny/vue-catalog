import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('invitations', () => {
  it('requires Manager+', () => {
    expect(requiredStaffRole('/staff/invitations')).toBe('MANAGER')
  })
})
