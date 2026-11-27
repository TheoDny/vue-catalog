import { describe, expect, it } from 'vitest'
import {
  catalogQueryString,
  clearFiltersKeepQ,
  isValidPriceRange,
  parseCatalogQuery,
  withPageReset,
} from '@/lib/catalogQuery'

describe('catalogQuery', () => {
  it('defaults sort to NAME_ASC, uses category slug, repeatable brand, and resets page', () => {
    const parsed = parseCatalogQuery({ category: 'kitchen', brand: ['A', 'B'] })
    expect(parsed.sort).toBe('NAME_ASC')
    expect(parsed.category).toBe('kitchen')
    expect(parsed.brand).toEqual(['A', 'B'])
    expect(withPageReset({ ...parsed, page: 4 }).page).toBe(1)
    expect(clearFiltersKeepQ({ q: 'pan', category: 'x', page: 2 }).q).toBe('pan')
    expect(catalogQueryString(parsed)).toContain('brand=A')
    expect(catalogQueryString(parsed)).not.toContain('facets')
  })

  it('rejects an invalid price range client-side', () => {
    expect(isValidPriceRange(20, 10)).toBe(false)
    expect(isValidPriceRange(10, 20)).toBe(true)
  })
})
