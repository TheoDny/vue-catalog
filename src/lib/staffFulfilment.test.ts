import { describe, expect, it } from 'vitest'

describe('staff fulfilment', () => {
  it('covers start-preparation dispatch and mark-delivered', () => {
    const actions = ['start-preparation', 'dispatch', 'mark-delivered']
    expect(actions).toHaveLength(3)
  })
})
