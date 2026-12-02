import { describe, expect, it } from 'vitest'
import { isValidHomepageHref } from './homepageHref'

describe('isValidHomepageHref', () => {
  it('accepts catalog query links and rejects absolute or slug paths', () => {
    expect(isValidHomepageHref('/catalog?category=audio')).toBe(true)
    expect(isValidHomepageHref('/catalog/audio')).toBe(false)
    expect(isValidHomepageHref('http://example.com')).toBe(false)
    expect(isValidHomepageHref('//cdn')).toBe(false)
  })
})
