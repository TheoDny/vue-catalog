import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'

describe('restocks list', () => {
  it('uses restock empty copy', () => {
    expect(emptyCopy.restocks.title).toBe('No restocks')
  })
})
