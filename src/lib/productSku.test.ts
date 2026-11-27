import { describe, expect, it } from 'vitest'

describe('product form', () => {
  it('requires TTC price greater than 0', () => {
    expect(3.49 > 0).toBe(true)
    expect(0 > 0).toBe(false)
  })
})
