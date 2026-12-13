import { staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** Sale-order `status` values for the list MultiFilterCombobox. */
export const SALE_ORDER_STATUS_OPTIONS = [
  { value: 'PREORDER', label: 'PREORDER' },
  { value: 'PLACED', label: 'PLACED' },
  { value: 'PREPARING', label: 'PREPARING' },
  { value: 'SHIPPED', label: 'SHIPPED' },
  { value: 'DELIVERED', label: 'DELIVERED' },
  { value: 'CANCELLED', label: 'CANCELLED' },
]

/** Delivery-row values for the list MultiFilterCombobox (client-side only). */
export const SALE_ORDER_DELIVERY_OPTIONS = [
  { value: 'PENDING', label: 'PENDING' },
  { value: 'PREPARING', label: 'PREPARING' },
  { value: 'IN_TRANSIT', label: 'IN_TRANSIT' },
  { value: 'DELIVERED', label: 'DELIVERED' },
  { value: 'CANCELLED', label: 'CANCELLED' },
]

export interface StaffOrderListFilters {
  q: string
  statuses: string[]
  deliveries: string[]
}

export interface StaffOrderQuery {
  q?: string
  status?: string
  page?: number
}

/**
 * Query string for `GET /staff/orders`.
 * Sends `q`, a single `status`, and `page`. Omits delivery and date filters.
 */
export function staffOrdersQuery(filters: StaffOrderQuery): string {
  const params = new URLSearchParams()
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  if (filters.status) params.set('status', filters.status)
  params.set('page', String(filters.page ?? 1))
  return `?${params.toString()}`
}

/** True when the row matches search, selected statuses, and selected deliveries. */
export function staffOrderMatchesFilters(item: StaffRow, filters: StaffOrderListFilters): boolean {
  if (filters.statuses.length) {
    const selected = new Set(filters.statuses.map((value) => value.toUpperCase()))
    if (!selected.has(staffStr(item, 'status').toUpperCase())) return false
  }
  if (filters.deliveries.length) {
    const selected = new Set(filters.deliveries.map((value) => value.toUpperCase()))
    if (!selected.has(staffStr(item, 'deliveryStatus').toUpperCase())) return false
  }
  const term = filters.q.trim().toLowerCase()
  if (!term) return true
  return [item.reference, item.email, item.customerEmail, item.id].some((value) =>
    String(value ?? '').toLowerCase().includes(term),
  )
}

/** Rows matching list filters, keeping API order (newest first). */
export function filterStaffOrders(rows: StaffRow[], filters: StaffOrderListFilters): StaffRow[] {
  return rows.filter((item) => staffOrderMatchesFilters(item, filters))
}
