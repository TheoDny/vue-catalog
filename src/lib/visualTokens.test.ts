import { describe, expect, it } from 'vitest'
import { mockupTokens } from '@/lib/visualTokens'

describe('storefront visual tokens', () => {
  it('matches mockup primary and 1312px content width', () => {
    expect(mockupTokens.primary).toBe('#0b6b4f')
    expect(mockupTokens.soft).toBe('#e9f1ed')
    expect(mockupTokens.storefrontContentMaxPx).toBe(1312)
  })
})
