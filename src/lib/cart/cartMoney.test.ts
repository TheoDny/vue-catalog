import { describe, expect, it } from 'vitest'
import {
  cartGrandTotalTtc,
  cartItemsHt,
  cartItemsVat,
  cartLineHt,
  cartLineTotalTtc,
  cartLineUnitTtc,
  cartLineVat,
  SIMULATED_DELIVERY_FEE,
} from '@/lib/cart/cartMoney'

describe('cartMoney', () => {
  it('reads priceTtc from catalog cart JSON', () => {
    const line = { quantity: 2, priceTtc: 79 }
    expect(cartLineUnitTtc(line)).toBe(79)
    expect(cartLineTotalTtc(line)).toBe(158)
  })

  it('reads checkout preview unitTtc', () => {
    expect(cartLineUnitTtc({ quantity: 1, unitTtc: 79 })).toBe(79)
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

  it('splits HT and VAT from TTC before checkout preview', () => {
    const line = { quantity: 3, priceTtc: 79, vatPercentage: 5.5 }
    expect(cartLineHt(line)).toBe(224.64)
    expect(cartLineVat(line)).toBe(12.36)
    expect(cartItemsHt([line])).toBe(224.64)
    expect(cartItemsVat([line])).toBe(12.36)
    expect(SIMULATED_DELIVERY_FEE).toBe(0)
  })
})
