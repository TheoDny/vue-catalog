export interface StaffMovementFilters {
  productId?: string
  reason?: string
  from?: string
  to?: string
  page?: number
}

/** Query string for `GET /staff/stock/movements`. */
export function staffMovementsQuery(filters: StaffMovementFilters): string {
  const params = new URLSearchParams()
  if (filters.productId) params.set('productId', filters.productId)
  if (filters.reason) params.set('reason', filters.reason)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  params.set('page', String(filters.page ?? 1))
  return `?${params.toString()}`
}
