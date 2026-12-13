import { describe, expect, it } from 'vitest'
import { catalogBrandNames } from '@/api/storefront'

describe('catalogBrandNames', () => {
  it('reads facet brands from the catalog page, not product cards', () => {
    expect(catalogBrandNames(undefined)).toEqual([])
    expect(
      catalogBrandNames({
        page: 1,
        pageCount: 1,
        totalItems: 2,
        items: [
          { id: '1', name: 'A', brand: 'OnPage', priceTtc: 1 },
        ],
        facets: { brands: [{ value: 'OnPage', count: 1 }, { value: 'OffPage', count: 4 }] },
      }),
    ).toEqual(['OnPage', 'OffPage'])
  })
})
