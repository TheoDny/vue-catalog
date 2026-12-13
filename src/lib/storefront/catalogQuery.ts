export interface CatalogFilters {
  q?: string
  category?: string[]
  brand?: string[]
  availability?: 'IN_STOCK'
  priceMin?: number
  priceMax?: number
  sort?: 'NAME_ASC' | 'NAME_DESC' | 'PRICE_ASC' | 'PRICE_DESC'
  page?: number
}

/** Sidebar draft applied only when the shopper clicks Apply filters. */
export interface CatalogFilterDraft {
  category: string[]
  brand: string[]
  availability?: 'IN_STOCK'
  priceMin?: number
  priceMax?: number
}

function parseRepeatable(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean)
  if (raw === undefined || raw === null || raw === '') return []
  return [String(raw)]
}

export function parseCatalogQuery(search: Record<string, unknown>): CatalogFilters {
  return {
    q: search.q ? String(search.q) : undefined,
    category: parseRepeatable(search.category),
    brand: parseRepeatable(search.brand),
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
  for (const slug of filters.category ?? []) params.append('category', slug)
  for (const brand of filters.brand ?? []) params.append('brand', brand)
  if (filters.availability) params.set('availability', filters.availability)
  if (filters.priceMin !== undefined) params.set('priceMin', String(filters.priceMin))
  if (filters.priceMax !== undefined) params.set('priceMax', String(filters.priceMax))
  params.set('sort', filters.sort ?? 'NAME_ASC')
  params.set('page', String(filters.page ?? 1))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

/** Vue Router query object (repeatable `category` and `brand` stay arrays). */
export function catalogRouteQuery(filters: CatalogFilters): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {}
  if (filters.q) query.q = filters.q
  if (filters.category?.length) query.category = filters.category
  if (filters.brand?.length) query.brand = filters.brand
  if (filters.availability) query.availability = filters.availability
  if (filters.priceMin !== undefined) query.priceMin = String(filters.priceMin)
  if (filters.priceMax !== undefined) query.priceMax = String(filters.priceMax)
  query.sort = filters.sort ?? 'NAME_ASC'
  query.page = String(filters.page ?? 1)
  return query
}

export function withPageReset(filters: CatalogFilters): CatalogFilters {
  return { ...filters, page: 1 }
}

export function clearFiltersKeepQ(filters: CatalogFilters): CatalogFilters {
  return { q: filters.q, sort: 'NAME_ASC', page: 1, category: [], brand: [] }
}

export function toggleListValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

/** Set membership from a checkbox `checked` event (idempotent if the event fires twice). */
export function setListChecked(values: string[], value: string, checked: boolean): string[] {
  if (checked) return values.includes(value) ? values : [...values, value]
  return values.filter((item) => item !== value)
}

export function parsePriceBound(raw: string | number | undefined | null): number | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined
  const n = typeof raw === 'number' ? raw : Number(String(raw).trim())
  return Number.isFinite(n) ? n : undefined
}

export function draftFromFilters(filters: CatalogFilters): CatalogFilterDraft {
  return {
    category: [...(filters.category ?? [])],
    brand: [...(filters.brand ?? [])],
    availability: filters.availability,
    priceMin: filters.priceMin,
    priceMax: filters.priceMax,
  }
}

/** Path + query string so repeatable `brand` / `category` are not collapsed by the router. */
export function catalogLocation(filters: CatalogFilters): string {
  const qs = catalogQueryString(filters)
  return qs ? `/catalog${qs}` : '/catalog'
}

/** Inclusive card range from the API page payload, without assuming a client page size. */
export function catalogShowingRange(page: {
  page: number
  pageCount: number
  totalItems: number
  items: unknown[]
}): { from: number; to: number; total: number; page: number; pageCount: number } | null {
  const total = page.totalItems
  if (!total) return null
  const current = page.page || 1
  const pageCount = page.pageCount || 1
  const count = page.items.length
  if (current <= 1) {
    return { from: 1, to: Math.min(count, total), total, page: current, pageCount }
  }
  if (current >= pageCount) {
    return { from: Math.max(1, total - count + 1), to: total, total, page: current, pageCount }
  }
  const from = (current - 1) * count + 1
  return { from, to: from + count - 1, total, page: current, pageCount }
}
