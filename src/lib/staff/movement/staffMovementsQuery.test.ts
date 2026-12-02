import { describe, expect, it } from 'vitest'
import { staffMovementsQuery } from './staffMovementsQuery'

describe('staffMovementsQuery', () => {
  it('maps productId, reason, dates, page', () => {
    expect(staffMovementsQuery({ productId: 'p1', reason: 'SALE', from: '2026-01-01', page: 2 })).toBe(
      '?productId=p1&reason=SALE&from=2026-01-01&page=2',
    )
  })
})
