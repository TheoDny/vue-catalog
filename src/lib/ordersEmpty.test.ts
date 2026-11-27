import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'

describe('account orders empty', () => {
  it('uses no active order copy', () => {
    expect(emptyCopy.currentOrders.title).toBe('No active order yet')
  })
})
