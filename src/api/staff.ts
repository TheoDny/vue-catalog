import { api } from '@/api/client'
import type { Page } from '@/api/types'

export function staffGet<T>(path: string): Promise<T> {
  return api(path)
}

export function staffMutate<T>(path: string, method: string, body?: unknown): Promise<T> {
  return api(path, { method, body })
}

export function getStaffProducts(query = ''): Promise<Page<Record<string, unknown>>> {
  return api(`/staff/products${query}`)
}

export function getStaffProduct(id: string): Promise<Record<string, unknown>> {
  return api(`/staff/products/${id}`)
}

export function getStaffCategories(): Promise<{ items: unknown[] }> {
  return api('/staff/categories')
}

export function getStaffSuppliers(query = ''): Promise<Page<Record<string, unknown>>> {
  return api(`/staff/suppliers${query}`)
}

export function getStaffSupplier(id: string): Promise<Record<string, unknown>> {
  return api(`/staff/suppliers/${id}`)
}

export function getStaffVatRates(): Promise<{ items: unknown[] }> {
  return api('/staff/vat-rates')
}

export function getStaffLogs(query = ''): Promise<Page<Record<string, unknown>>> {
  return api(`/staff/logs${query}`)
}

export function getStaffMovements(query = ''): Promise<Page<Record<string, unknown>>> {
  return api(`/staff/stock/movements${query}`)
}

export function getStaffRestocks(query = ''): Promise<Page<Record<string, unknown>>> {
  return api(`/staff/restocks${query}`)
}

export function getStaffRestock(id: string): Promise<Record<string, unknown>> {
  return api(`/staff/restocks/${id}`)
}

export function getStaffOrders(query = ''): Promise<Page<Record<string, unknown>>> {
  return api(`/staff/orders${query}`)
}

export function getStaffOrder(id: string): Promise<Record<string, unknown>> {
  return api(`/staff/orders/${id}`)
}

export function getStaffHomepage(): Promise<Record<string, unknown>> {
  return api('/staff/homepage')
}

export function getStaffInvitations(): Promise<{ items: unknown[] }> {
  return api('/staff/invitations')
}

export function getStaffAccounts(): Promise<{ items: unknown[] }> {
  // Always send `q` so PostgreSQL types the LIKE bind as text. A missing param is null
  // and the backend query becomes `lower(bytea)`, which 500s (surfaced as 401 on /error).
  return api('/staff/accounts?q=')
}

export function uploadStaffProductImage(productId: string, file: File): Promise<Record<string, unknown>> {
  const body = new FormData()
  body.append('file', file)
  return api(`/staff/products/${productId}/images`, { method: 'POST', body })
}

/**
 * PUT `/staff/products/{id}/images/order` — permutation of images that exist
 * after deletes/uploads. First id is primary. Never use POST `/images` for this.
 */
export function reorderStaffProductImages(
  productId: string,
  imageIds: string[],
): Promise<Record<string, unknown>> {
  return api(`/staff/products/${productId}/images/order`, { method: 'PUT', body: { imageIds } })
}

/** PUT `/staff/homepage/carousel/order` — permutation of existing slide ids. */
export function reorderHomepageCarousel(itemIds: string[]): Promise<Record<string, unknown>> {
  return api('/staff/homepage/carousel/order', { method: 'PUT', body: { itemIds } })
}

export function uploadHomepageSlide(
  file: File,
  href: string,
  copy?: { kicker?: string; title?: string; ctaLabel?: string },
): Promise<Record<string, unknown>> {
  const body = new FormData()
  body.append('file', file)
  const query = new URLSearchParams({ href })
  if (copy?.kicker) query.set('kicker', copy.kicker)
  if (copy?.title) query.set('title', copy.title)
  if (copy?.ctaLabel) query.set('ctaLabel', copy.ctaLabel)
  return api(`/staff/homepage/carousel?${query}`, { method: 'POST', body })
}

/** PATCH `/staff/homepage/carousel/{itemId}` — href and overlay copy. Null fields stay unchanged. */
export function patchHomepageCarousel(
  itemId: string,
  body: { href?: string; kicker?: string; title?: string; ctaLabel?: string },
): Promise<Record<string, unknown>> {
  return api(`/staff/homepage/carousel/${itemId}`, { method: 'PATCH', body })
}
