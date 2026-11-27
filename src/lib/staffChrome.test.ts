import { describe, expect, it } from 'vitest'
import { mockupTokens } from '@/lib/visualTokens'

describe('staff chrome', () => {
  it('uses mockup sidebar fill', () => {
    expect(mockupTokens.sidebar).toBe('#f1f6f3')
  })
})
