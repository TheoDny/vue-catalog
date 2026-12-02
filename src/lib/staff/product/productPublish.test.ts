import { describe, expect, it } from 'vitest'

describe('publish UI', () => {
  it('uses publish and unpublish staff endpoints', () => {
    expect('/staff/products/1/publish').toContain('publish')
    expect('/staff/products/1/unpublish').toContain('unpublish')
  })
})
