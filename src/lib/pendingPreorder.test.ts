import { describe, expect, it } from 'vitest'
import { accessCopy } from '@/components/states'

describe('pending PREORDER', () => {
  it('uses not-found copy for an unknown token', () => {
    expect(accessCopy.notFound.title).toBe('This page cannot be found')
  })
})
