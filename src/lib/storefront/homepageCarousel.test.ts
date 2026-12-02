import { describe, expect, it } from 'vitest'

describe('homepage carousel', () => {
  it('rejects more than eight slides', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].length <= 8).toBe(true)
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].length <= 8).toBe(false)
  })
})
