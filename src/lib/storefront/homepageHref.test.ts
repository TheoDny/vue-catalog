import { describe, expect, it } from 'vitest'
import { homepageSafeHref, isValidHomepageHref } from './homepageHref'

describe('isValidHomepageHref', () => {
  it('accepts catalog query links and rejects absolute, protocol, or slug paths', () => {
    expect(isValidHomepageHref('/catalog?category=audio')).toBe(true)
    expect(isValidHomepageHref('/catalog/audio')).toBe(false)
    expect(isValidHomepageHref('http://example.com')).toBe(false)
    expect(isValidHomepageHref('//cdn')).toBe(false)
    expect(isValidHomepageHref('/javascript:alert(1)')).toBe(false)
    expect(isValidHomepageHref('/catalog\\evil')).toBe(false)
    expect(isValidHomepageHref('/%2f%2fcdn')).toBe(false)
    expect(homepageSafeHref('http://evil.example')).toBe('/catalog')
    expect(homepageSafeHref('/catalog?category=audio')).toBe('/catalog?category=audio')
  })
})
