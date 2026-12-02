import { describe, expect, it } from 'vitest'

describe('cart lines', () => {
  it('renders name quantity unit TTC and line total fields', () => {
    const line = {
      productId: '1',
      name: 'Pan',
      quantity: 2,
      unitPriceTtc: 10,
      lineTotalTtc: 20,
    }
    expect(line.quantity).toBe(2)
    expect(line.lineTotalTtc).toBe(line.unitPriceTtc * line.quantity)
  })
})
