export interface StaffProductFilters {
  q?: string
  category?: string
  published?: 'true' | 'false' | ''
  stock?: 'OUT' | 'LOW' | ''
  supplier?: string
  page?: number
}

/** Query string for `GET /staff/products` (page size is server-side 50). */
export function staffProductsQuery(filters: StaffProductFilters): string {
  const params = new URLSearchParams()
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  if (filters.category) params.set('category', filters.category)
  if (filters.published) params.set('published', filters.published)
  if (filters.stock) params.set('stock', filters.stock)
  if (filters.supplier) params.set('supplier', filters.supplier)
  params.set('page', String(filters.page ?? 1))
  return `?${params.toString()}`
}
