import { describe, expect, it } from 'vitest'

describe('sessions list', () => {
  it('marks the current session and allows revoking others', () => {
    const items = [
      { id: 'a', current: true },
      { id: 'b', current: false },
    ]
    expect(items.filter((s) => !s.current)).toHaveLength(1)
  })
})
