import { describe, expect, it } from 'vitest'
import { truncateLabel, visibleFilterBadges } from './filterBadges'

describe('filterBadges', () => {
  it('truncates labels longer than 10 characters', () => {
    expect(truncateLabel('Nord Pulse Over-Ear')).toBe('Nord Pulse…')
    expect(truncateLabel('Atlas')).toBe('Atlas')
  })

  it('shows at most four badges then N more', () => {
    expect(visibleFilterBadges(['a', 'b', 'c', 'd', 'e', 'f'])).toEqual({
      shown: ['a', 'b', 'c', 'd'],
      more: 2,
    })
  })
})
