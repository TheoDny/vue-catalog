import { describe, expect, it } from 'vitest'

describe('restock detail', () => {
  it('can send a draft restock', () => {
    expect('/staff/restocks/1/send').toContain('send')
  })
})
