import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'

describe('restocks list', () => {
  it('uses restock empty copy', () => {
    expect(emptyCopy.restocks.title).toBe('No restocks')
  })

  it('uses Needs attention empty copy when that section has no rows', () => {
    expect(emptyCopy.restocksAttention.title).toBe('Nothing needs attention')
  })
})
