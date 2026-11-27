import { describe, expect, it } from 'vitest'
import { requiredStaffRole } from '@/router/guards'

describe('VAT admin', () => {
  it('requires Admin on /staff/vat', () => {
    expect(requiredStaffRole('/staff/vat')).toBe('ADMIN')
  })
})
