import { describe, expect, it } from 'vitest'
import { catalogCategoryLocation, catalogSearchLocation } from '@/lib/storefront/catalogNav'

describe('catalogNav', () => {
  it('search submit goes to /catalog?q= with page 1', () => {
    expect(catalogSearchLocation('  pans  ')).toEqual({
      path: '/catalog',
      query: { q: 'pans', page: '1' },
    })
  })

  it('category click uses /catalog?category=slug', () => {
    expect(catalogCategoryLocation('kitchen')).toEqual({
      path: '/catalog',
      query: { category: 'kitchen', page: '1' },
    })
  })
})
