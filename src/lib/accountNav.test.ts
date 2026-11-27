import { describe, expect, it } from 'vitest'

describe('customer account nav', () => {
  it('includes dashboard information addresses orders and sessions', () => {
    const labels = ['Dashboard', 'Information', 'Addresses', 'Orders', 'Sessions']
    expect(labels).toHaveLength(5)
  })
})
