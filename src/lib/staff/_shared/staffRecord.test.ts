import { describe, expect, it } from 'vitest'
import { staffCountBy, staffDay, staffNum, staffStatusClass, staffStr, staffVersion } from './staffRecord'

describe('staffRecord', () => {
  it('reads strings, numbers, and status counts', () => {
    const rows = [{ status: 'DRAFT' }, { status: 'SENT' }, { status: 'draft' }]
    expect(staffStr(rows[0], 'status')).toBe('DRAFT')
    expect(staffNum({ quantity: '4' }, 'quantity')).toBe(4)
    expect(staffCountBy(rows, 'status', 'DRAFT')).toBe(2)
  })

  it('keeps JPA version 0 instead of treating it as missing', () => {
    expect(staffVersion({ version: 0 })).toBe(0)
    expect(staffVersion({ version: 1 })).toBe(1)
    expect(staffVersion({})).toBe(0)
  })

  it('maps status tones used on mockup badges', () => {
    expect(staffStatusClass('PREORDER')).toContain('fff1d7')
    expect(staffStatusClass('PREPARING')).toContain('e8f0ff')
    expect(staffStatusClass('REFUSED')).toContain('destructive')
    expect(staffDay('2026-10-12T09:41:00Z')).toMatch(/Oct/)
  })
})
