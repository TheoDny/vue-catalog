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

export function getStaffSuppliers(): Promise<Page<Record<string, unknown>>> {
  return api('/staff/suppliers')
}

export function getStaffSupplier(id: string): Promise<Record<string, unknown>> {
  return api(`/staff/suppliers/${id}`)
}

export function getStaffVatRates(): Promise<{ items: unknown[] }> {
  return api('/staff/vat-rates')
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
  return api('/staff/accounts')
}
