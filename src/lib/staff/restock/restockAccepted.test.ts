import { describe, expect, it } from 'vitest'
import { clampAccepted } from './restockAccepted'

describe('clampAccepted', () => {
  it('defaults within 0…ordered', () => {
    expect(clampAccepted(4, 4)).toBe(4)
    expect(clampAccepted(4, 9)).toBe(4)
    expect(clampAccepted(4, -1)).toBe(0)
  })
})
