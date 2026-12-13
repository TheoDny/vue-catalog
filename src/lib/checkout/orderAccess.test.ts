import { describe, expect, it } from 'vitest'
import { accessCopy } from '@/components/states'

describe('order access token', () => {
  it('renders not-found for an unknown token', () => {
    expect(accessCopy.notFound.eyebrow).toBe('404')
  })
})
