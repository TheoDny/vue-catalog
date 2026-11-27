import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'

describe('stock movements', () => {
  it('has a dedicated empty copy', () => {
    expect(emptyCopy.stockMovements.title).toBe('No stock movements')
  })
})
