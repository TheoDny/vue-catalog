import { describe, expect, it } from 'vitest'
import { staffLogsQuery } from '@/lib/staff/log/staffLogsQuery'

describe('staffLogsQuery', () => {
  it('always includes page and omits empty filters', () => {
    expect(staffLogsQuery({ page: 2 })).toBe('?page=2')
  })

  it('serializes kind action dates and actor search', () => {
    expect(
      staffLogsQuery({
        kind: 'ERROR',
        action: 'HTTP_UNHANDLED',
        resourceType: 'ORDER',
        from: '2026-01-01',
        to: '2026-01-31',
        q: 'ada@',
        page: 1,
      }),
    ).toBe(
      '?kind=ERROR&action=HTTP_UNHANDLED&resourceType=ORDER&from=2026-01-01&to=2026-01-31&q=ada%40&page=1',
    )
  })
})
