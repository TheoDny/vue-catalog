import { describe, expect, it } from 'vitest'
import { isDefaultAddress } from './addressDefault'

describe('isDefaultAddress', () => {
  it('reads Spring `default` and the older isDefault flag', () => {
    expect(isDefaultAddress({ default: true })).toBe(true)
    expect(isDefaultAddress({ isDefault: true })).toBe(true)
    expect(isDefaultAddress({})).toBe(false)
  })
})
