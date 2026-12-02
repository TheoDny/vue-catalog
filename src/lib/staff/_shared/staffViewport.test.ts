import { describe, expect, it } from 'vitest'
import { staffSidebarStacked } from '@/lib/staff/_shared/staffViewport'

describe('staffSidebarStacked', () => {
  it('stacks the sidebar below 768px and keeps it beside content on desktop', () => {
    expect(staffSidebarStacked(390)).toBe(true)
    expect(staffSidebarStacked(1440)).toBe(false)
  })
})
