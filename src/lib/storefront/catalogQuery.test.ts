import { describe, expect, it } from 'vitest'
import {
  catalogLocation,
  catalogQueryString,
  catalogShowingRange,
  catalogRouteQuery,
  clearFiltersKeepQ,
  isValidPriceRange,
  parseCatalogQuery,
  parsePriceBound,
  setListChecked,
  toggleListValue,
  withPageReset,
} from '@/lib/storefront/catalogQuery'

describe('catalogQuery', () => {
  it('defaults sort to NAME_ASC, uses repeatable category and brand, and resets page', () => {
    const parsed = parseCatalogQuery({ category: ['kitchen', 'audio'], brand: ['A', 'B'] })
    expect(parsed.sort).toBe('NAME_ASC')
    expect(parsed.category).toEqual(['kitchen', 'audio'])
    expect(parsed.brand).toEqual(['A', 'B'])
    expect(parseCatalogQuery({ category: 'kitchen' }).category).toEqual(['kitchen'])
    expect(withPageReset({ ...parsed, page: 4 }).page).toBe(1)
    expect(clearFiltersKeepQ({ q: 'pan', category: ['x'], page: 2 }).q).toBe('pan')
    expect(clearFiltersKeepQ({ q: 'pan', category: ['x'] }).category).toEqual([])
    expect(catalogQueryString(parsed)).toContain('category=kitchen')
    expect(catalogQueryString(parsed)).toContain('category=audio')
    expect(catalogQueryString(parsed)).toContain('brand=A')
    expect(catalogQueryString(parsed)).not.toContain('facets')
    expect(catalogRouteQuery(parsed).category).toEqual(['kitchen', 'audio'])
    expect(catalogRouteQuery(parsed).brand).toEqual(['A', 'B'])
  })

  it('rejects an invalid price range client-side', () => {
    expect(isValidPriceRange(20, 10)).toBe(false)
    expect(isValidPriceRange(10, 20)).toBe(true)
  })

  it('toggles a value in a filter list', () => {
    expect(toggleListValue(['audio'], 'home')).toEqual(['audio', 'home'])
    expect(toggleListValue(['audio', 'home'], 'audio')).toEqual(['home'])
    expect(setListChecked(['audio'], 'home', true)).toEqual(['audio', 'home'])
    expect(setListChecked(['audio', 'home'], 'home', true)).toEqual(['audio', 'home'])
    expect(setListChecked(['audio'], 'audio', false)).toEqual([])
  })

  it('parses price bounds and builds a catalog path with brand', () => {
    expect(parsePriceBound('')).toBeUndefined()
    expect(parsePriceBound(20)).toBe(20)
    expect(parsePriceBound('10.5')).toBe(10.5)
    expect(parsePriceBound('nope')).toBeUndefined()
    expect(catalogLocation({ brand: ['Atlas'], sort: 'NAME_ASC', page: 1 })).toBe(
      '/catalog?brand=Atlas&sort=NAME_ASC&page=1',
    )
  })

  it('derives showing X–Y from the API page, not a fixed client page size', () => {
    expect(
      catalogShowingRange({
        page: 3,
        pageCount: 3,
        totalItems: 59,
        items: new Array(5),
      }),
    ).toEqual({ from: 55, to: 59, total: 59, page: 3, pageCount: 3 })
  })
})
