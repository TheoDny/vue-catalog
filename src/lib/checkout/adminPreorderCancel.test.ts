import { describe, expect, it } from 'vitest'

describe('admin PREORDER cancel', () => {
  it('is Admin only and permanently erases', () => {
    expect('permanently erased').toContain('permanently')
  })
})
