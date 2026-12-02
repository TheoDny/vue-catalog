import { describe, expect, it } from 'vitest'
import { filterValuesSelected, toggleExclusiveValue, toggleFilterValues } from './toggleFilterValues'

describe('toggleFilterValues', () => {
  it('adds missing values and removes them when all are selected', () => {
    expect(toggleFilterValues([], ['SALE_RESERVED'])).toEqual(['SALE_RESERVED'])
    expect(toggleFilterValues(['SALE_RESERVED'], ['SALE_RESERVED'])).toEqual([])
    expect(toggleFilterValues(['SALE_RESERVED'], ['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE'])).toEqual([
      'SALE_RESERVED',
      'PREORDER_RELEASED',
      'SALE_CANCELLED_RELEASE',
    ])
    expect(
      toggleFilterValues(['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE'], ['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE']),
    ).toEqual([])
  })

  it('treats a KPI as active only when every mapped value is selected', () => {
    expect(filterValuesSelected(['IN_TRANSIT'], ['IN_TRANSIT'])).toBe(true)
    expect(filterValuesSelected(['PREORDER_RELEASED'], ['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE'])).toBe(false)
    expect(filterValuesSelected(['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE'], ['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE'])).toBe(
      true,
    )
  })

  it('clears a single-select filter when the same value is clicked again', () => {
    expect(toggleExclusiveValue('', 'LOW', '')).toBe('LOW')
    expect(toggleExclusiveValue('LOW', 'LOW', '')).toBe('')
    expect(toggleExclusiveValue('pending' as const, 'pending', 'all')).toBe('all')
  })
})
