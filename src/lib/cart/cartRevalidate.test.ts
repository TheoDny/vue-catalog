import { describe, expect, it } from 'vitest'
import { applyValidatedCart, shouldFetchSessionCart } from '@/lib/cart/cartRevalidate'

describe('cart revalidate', () => {
  it('Guest validate replaces local quantities and drops removed products', () => {
    const next = applyValidatedCart(
      [
        { productId: 'a', quantity: 4 },
        { productId: 'gone', quantity: 1 },
      ],
      {
        itemCount: 2,
        lines: [{ productId: 'a', name: 'Pan', quantity: 2, unitPriceTtc: 10, lineTotalTtc: 20 }],
      },
    )
    expect(next).toEqual([{ productId: 'a', quantity: 2 }])
  })

  it('session open uses GET /cart', () => {
    expect(shouldFetchSessionCart(true)).toBe('validate')
    expect(shouldFetchSessionCart(false)).toBe('get')
  })

  it('skips validate when the guest cart has no lines', () => {
    expect(shouldFetchSessionCart(true, 0)).toBe('empty')
  })
})
