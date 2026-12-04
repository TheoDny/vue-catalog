import { ApiError } from '@/api/errors'
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand, staffProductName, staffProductThumbUrl } from '@/lib/staff/product/staffProductIdentity'

/** Newest terminal restocks shown under "Recently decided" (never filtered). */
export const RESTOCK_RECENT_DECIDED_LIMIT = 5

/** Badge classes for restock statuses (list/detail mockups). */
export function restockStatusClass(status: string): string {
  const value = status.toUpperCase()
  if (value === 'SENT') return 'bg-[#e8f0ff] text-[#185fa5]'
  if (value.includes('PARTIAL')) return 'bg-[#fff1d7] text-[#a45d12]'
  if (value.includes('REFUS')) return 'bg-destructive/10 text-destructive'
  if (value === 'ACCEPTED') return 'bg-primary/10 text-primary'
  return 'bg-muted text-muted-foreground'
}

/** True when the restock still needs staff action. */
export function isRestockActionNeeded(status: string): boolean {
  const value = status.toUpperCase()
  return value === 'DRAFT' || value === 'SENT'
}

/** True when the restock is a terminal record. */
export function isRestockTerminal(status: string): boolean {
  const value = status.toUpperCase()
  return value === 'ACCEPTED' || value === 'PARTIALLY_ACCEPTED' || value === 'REFUSED'
}

/** List-row next-step copy. */
export function restockNextStep(status: string): string {
  const value = status.toUpperCase()
  if (value === 'DRAFT') return 'Review lines, then send'
  if (value === 'SENT') return 'Record accepted quantities'
  return 'View the frozen record'
}

/** Decision label from ordered vs accepted unit totals. */
export function restockDecisionLabel(ordered: number, accepted: number): 'ACCEPTED' | 'PARTIALLY ACCEPTED' | 'REFUSED' {
  if (accepted <= 0) return 'REFUSED'
  if (accepted >= ordered) return 'ACCEPTED'
  return 'PARTIALLY ACCEPTED'
}

/** Sum ordered quantities on restock lines. */
export function restockOrderedUnits(lines: StaffRow[]): number {
  return lines.reduce((sum, line) => sum + (staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')), 0)
}

/** Sum accepted quantities on restock lines. */
export function restockAcceptedUnits(lines: StaffRow[]): number {
  return lines.reduce((sum, line) => sum + staffNum(line, 'acceptedQuantity'), 0)
}

/** Optimistic-lock version; JPA `@Version` starts at `0`. */
export function restockVersion(row: StaffRow): number {
  if (row.version == null || row.version === '') return 0
  return staffNum(row, 'version')
}

/** True when POST `/send` failed because the draft is empty or already left DRAFT. */
export function isRestockSendConflict(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409 && error.code === 'CANCEL_NOT_ALLOWED'
}

/** Format an ISO timestamp as "12 Oct 2026, 15:04". */
export function staffDateTime(value: unknown): string {
  if (!value) return '—'
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Sort key for restock list rows (newest activity first). */
export function restockStamp(item: StaffRow): number {
  const stamp = new Date(String(item.updatedAt ?? item.decidedAt ?? item.createdAt ?? 0)).getTime()
  return Number.isNaN(stamp) ? 0 : stamp
}

/** Copy of rows ordered by newest `updatedAt` / `decidedAt` / `createdAt`. */
export function sortRestocksNewestFirst(rows: StaffRow[]): StaffRow[] {
  return [...rows].sort((a, b) => restockStamp(b) - restockStamp(a))
}

export type RestockAttentionFilters = {
  q: string
  statuses: string[]
  suppliers: string[]
}

/**
 * Search, DRAFT/SENT status, and supplier. Used only for Needs attention.
 * Recently decided ignores these filters.
 */
export function restockMatchesAttentionFilters(item: StaffRow, filters: RestockAttentionFilters): boolean {
  if (!isRestockActionNeeded(staffStr(item, 'status'))) return false
  if (filters.statuses.length) {
    const selected = new Set(filters.statuses.map((value) => value.toUpperCase()))
    if (!selected.has(staffStr(item, 'status').toUpperCase())) return false
  }
  if (filters.suppliers.length) {
    const key = String(item.supplierId ?? item.supplierName ?? '')
    if (!filters.suppliers.includes(key)) return false
  }
  const term = filters.q.trim().toLowerCase()
  if (!term) return true
  return [item.reference, item.supplierName, item.id, item.status].some((value) =>
    String(value ?? '').toLowerCase().includes(term),
  )
}

/** All draft/sent rows matching Needs attention filters, newest first. */
export function restockAttentionList(rows: StaffRow[], filters: RestockAttentionFilters): StaffRow[] {
  return sortRestocksNewestFirst(rows.filter((item) => restockMatchesAttentionFilters(item, filters)))
}

/** Newest `RESTOCK_RECENT_DECIDED_LIMIT` terminal restocks. Ignores list filters. */
export function restockRecentlyDecidedList(rows: StaffRow[]): StaffRow[] {
  return sortRestocksNewestFirst(rows.filter((item) => isRestockTerminal(staffStr(item, 'status')))).slice(
    0,
    RESTOCK_RECENT_DECIDED_LIMIT,
  )
}

/** Text color for accepted-units summary on a decided row. */
export function restockUnitsClass(status: string): string {
  const value = status.toUpperCase()
  if (value.includes('PARTIAL')) return 'text-[#a45d12]'
  if (value.includes('REFUS')) return 'text-destructive'
  if (value === 'ACCEPTED') return 'text-primary'
  return 'text-muted-foreground'
}

/** Subtitle for a decided list row ("Decided by … · date"). */
export function restockDecidedMeta(item: StaffRow): string {
  const when = staffDateTime(item.decidedAt ?? item.updatedAt ?? item.createdAt)
  const actor =
    staffStr(item, 'decidedByName', '') ||
    staffStr(item, 'decidedBy', '') ||
    staffStr(item, 'updatedByName', '')
  if (!actor || actor === '—') return when
  return `Decided by ${actor} · ${when}`
}

/**
 * Draft-line labels and current on-hand stock.
 * Stock comes from merged catalog rows (`stockQuantity` / `stock`); supplier `products[]` is thin and has none.
 */
export function restockProductMeta(
  productId: string,
  linked: StaffRow[],
  snapshotLines: StaffRow[],
): { name: string; sku: string; stock: number; brand: string; imageUrl?: string } {
  const snapshot = snapshotLines.find((line) => staffStr(line, 'productId', staffStr(line, 'id')) === productId)
  const found = linked.find((item) => {
    const id = staffStr(item, 'id', '')
    return (id && id !== '—' ? id : staffStr(item, 'productId', '')) === productId
  })
  const row = found ?? snapshot ?? {}
  const sku = snapshot ? staffStr(snapshot, 'sku', '') : found ? staffStr(found, 'sku', '') : ''
  return {
    name: snapshot ? staffProductName(snapshot, productId) : found ? staffProductName(found, productId) : productId,
    sku: sku === '—' ? '' : sku,
    brand: staffProductBrand(found) || staffProductBrand(snapshot),
    imageUrl: staffProductThumbUrl(found) ?? staffProductThumbUrl(snapshot),
    stock: staffNum(row, 'stockQuantity') || staffNum(row, 'stock') || staffNum(row, 'currentStock'),
  }
}
