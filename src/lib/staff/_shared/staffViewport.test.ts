import { describe, expect, it } from 'vitest'
import { staffSidebarStacked } from '@/lib/staff/_shared/staffViewport'

describe('staffSidebarStacked', () => {
  it('uses a nav sheet below 768px and keeps the sidebar beside content on desktop', () => {
    expect(staffSidebarStacked(390)).toBe(true)
    expect(staffSidebarStacked(767)).toBe(true)
    expect(staffSidebarStacked(768)).toBe(false)
    expect(staffSidebarStacked(1440)).toBe(false)
  })
})
