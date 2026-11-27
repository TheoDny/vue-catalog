export interface CatalogFilters {
  q?: string
  category?: string
  brand?: string[]
  availability?: 'IN_STOCK'
  priceMin?: number
  priceMax?: number
  sort?: 'NAME_ASC' | 'NAME_DESC' | 'PRICE_ASC' | 'PRICE_DESC'
  page?: number
}

export function parseCatalogQuery(search: Record<string, unknown>): CatalogFilters {
  const brandRaw = search.brand
  const brands = Array.isArray(brandRaw)
    ? brandRaw.map(String)
    : brandRaw
      ? [String(brandRaw)]
      : []
  return {
    q: search.q ? String(search.q) : undefined,
    category: search.category ? String(search.category) : undefined,
    brand: brands,
    availability: search.availability === 'IN_STOCK' ? 'IN_STOCK' : undefined,
    priceMin: search.priceMin !== undefined && search.priceMin !== '' ? Number(search.priceMin) : undefined,
    priceMax: search.priceMax !== undefined && search.priceMax !== '' ? Number(search.priceMax) : undefined,
    sort: (search.sort as CatalogFilters['sort']) || 'NAME_ASC',
    page: search.page ? Number(search.page) : 1,
  }
}

export function isValidPriceRange(min?: number, max?: number): boolean {
  if (min === undefined || max === undefined) return true
  if (Number.isNaN(min) || Number.isNaN(max)) return false
  return min <= max
}

export function catalogQueryString(filters: CatalogFilters): string {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)
  for (const brand of filters.brand ?? []) params.append('brand', brand)
  if (filters.availability) params.set('availability', filters.availability)
  if (filters.priceMin !== undefined) params.set('priceMin', String(filters.priceMin))
  if (filters.priceMax !== undefined) params.set('priceMax', String(filters.priceMax))
  params.set('sort', filters.sort ?? 'NAME_ASC')
  params.set('page', String(filters.page ?? 1))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function withPageReset(filters: CatalogFilters): CatalogFilters {
  return { ...filters, page: 1 }
}

export function clearFiltersKeepQ(filters: CatalogFilters): CatalogFilters {
  return { q: filters.q, sort: 'NAME_ASC', page: 1, brand: [] }
}
