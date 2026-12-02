import { describe, expect, it } from 'vitest'
import { isBuyable, stockMessage } from '@/lib/storefront/stockMessage'

describe('stockMessage', () => {
  it('maps 0 to Out of stock and disables add', () => {
    expect(stockMessage(0)).toBe('Out of stock')
    expect(isBuyable(0)).toBe(false)
  })

  it('maps 1..5 to Only N left', () => {
    expect(stockMessage(3)).toBe('Only 3 left')
    expect(isBuyable(3)).toBe(true)
  })

  it('omits the message when stock is absent', () => {
    expect(stockMessage(undefined)).toBeNull()
    expect(isBuyable(undefined)).toBe(true)
  })
})
