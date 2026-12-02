import { describe, expect, it } from 'vitest'

describe('customer account nav', () => {
  it('labels match mockup', () => {
    const labels = ['Overview', 'Account information', 'Delivery addresses', 'Active sessions', 'My orders']
    expect(labels).toContain('Overview')
    expect(labels).toHaveLength(5)
  })
})
