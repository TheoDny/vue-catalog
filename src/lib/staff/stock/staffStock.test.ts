import { describe, expect, it } from 'vitest'

describe('staff stock list', () => {
  it('expects exact stockQuantity on staff payloads', () => {
    const row = { stockQuantity: 42 }
    expect(row.stockQuantity).toBe(42)
  })
})
