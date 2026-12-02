import { describe, expect, it } from 'vitest'
import { cartGrandTotalTtc, cartLineTotalTtc, cartLineUnitTtc } from '@/lib/cart/cartMoney'

describe('cartMoney', () => {
  it('reads priceTtc from catalog cart JSON', () => {
    const line = { quantity: 2, priceTtc: 79 }
    expect(cartLineUnitTtc(line)).toBe(79)
    expect(cartLineTotalTtc(line)).toBe(158)
  })

  it('prefers explicit unit and line totals when present', () => {
    const line = { quantity: 2, unitPriceTtc: 10, lineTotalTtc: 20, priceTtc: 99 }
    expect(cartLineUnitTtc(line)).toBe(10)
    expect(cartLineTotalTtc(line)).toBe(20)
  })

  it('sums lines when the cart has no totalTtc', () => {
    expect(
      cartGrandTotalTtc({
        lines: [
          { quantity: 1, priceTtc: 79 },
          { quantity: 1, priceTtc: 749 },
        ],
      }),
    ).toBe(828)
  })
})
