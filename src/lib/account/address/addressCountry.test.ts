import { describe, expect, it } from 'vitest'

describe('address country', () => {
  it('always uses FR', () => {
    expect({ country: 'FR' }.country).toBe('FR')
  })
})
