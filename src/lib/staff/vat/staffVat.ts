import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

export type VatStatusFilter = 'all' | 'active' | 'inactive'
export type VatUsageFilter = 'all' | 'in-use' | 'unused'
export type VatSort = 'percentage' | 'name' | 'usage'

const ACTIVE_CIRCLES = [
  'bg-[#d9eee6] text-primary',
  'bg-[#e8effc] text-[#2563eb]',
  'bg-[#f3e8ff] text-[#7c3aed]',
] as const

/** Percentage on the row (`percentage` or legacy `rate`). */
export function vatPercentage(row: StaffRow): number {
  return staffNum(row, 'percentage') || staffNum(row, 'rate')
}

/** True unless `active` is explicitly false. */
export function vatIsActive(row: StaffRow): boolean {
  return row.active !== false
}

/** True when products or sale-order lines still reference the rate. */
export function vatIsInUse(row: StaffRow): boolean {
  if (row.inUse === true || row.used === true) return true
  return vatProductCount(row) > 0 || vatOrderLineCount(row) > 0
}

/** Assigned catalog products (`productCount` / `productsCount`). */
export function vatProductCount(row: StaffRow): number {
  return staffNum(row, 'productCount') || staffNum(row, 'productsCount')
}

/** Frozen sale-order lines (`orderLineCount` / `saleOrderLineCount` / `lineCount`). */
export function vatOrderLineCount(row: StaffRow): number {
  return staffNum(row, 'orderLineCount') || staffNum(row, 'saleOrderLineCount') || staffNum(row, 'lineCount')
}

/** Compact percent label without trailing zeros (`20%`, `5.5%`). */
export function formatVatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0%'
  return `${Number.parseFloat(value.toFixed(2))}%`
}

/** KPI totals for the VAT directory (counts the unfiltered list). */
export function vatCounts(rows: StaffRow[]): {
  total: number
  active: number
  inactive: number
  protected: number
} {
  let active = 0
  let protectedCount = 0
  for (const row of rows) {
    if (vatIsActive(row)) active += 1
    if (vatIsInUse(row)) protectedCount += 1
  }
  return { total: rows.length, active, inactive: rows.length - active, protected: protectedCount }
}

/** Subtitle under the rate name: API `description`, else a status fallback. */
export function vatDescription(row: StaffRow): string {
  const description = staffStr(row, 'description', '')
  if (description && description !== '—') return description
  if (!vatIsActive(row)) return 'Inactive; existing product assignments remain'
  if (!vatIsInUse(row)) return 'Eligible for new product assignments'
  return 'Default rate for catalog assignments'
}

/** Primary usage line (`Not in use` when both counts are 0). */
export function vatUsagePrimary(row: StaffRow): string {
  const products = vatProductCount(row)
  if (!vatIsInUse(row)) return 'Not in use'
  return `${products.toLocaleString('en-GB')} product${products === 1 ? '' : 's'}`
}

/** Secondary usage line. */
export function vatUsageSecondary(row: StaffRow): string {
  const products = vatProductCount(row)
  const lines = vatOrderLineCount(row)
  if (!vatIsInUse(row)) return `${products} products - ${lines} order lines`
  return `${lines.toLocaleString('en-GB')} order line${lines === 1 ? '' : 's'}`
}

/** Locked vs editable pill label. */
export function vatRulesLabel(row: StaffRow): string {
  if (vatIsInUse(row)) return `LOCKED ${formatVatPercent(vatPercentage(row))}`
  return 'EDITABLE'
}

/** Rules column hint under the pill. */
export function vatRulesHint(row: StaffRow): string {
  return vatIsInUse(row) ? 'Delete unavailable' : 'Percentage and delete allowed'
}

/** Circle fill/text for the percent badge; inactive rates stay muted. */
export function vatCircleClass(row: StaffRow, activeIndex: number): string {
  if (!vatIsActive(row)) return 'bg-[#ecefed] text-muted-foreground'
  return ACTIVE_CIRCLES[Math.abs(activeIndex) % ACTIVE_CIRCLES.length]
}

/** Row surface: green border when unused; otherwise alternating directory fills. */
export function vatRowClass(row: StaffRow, index: number): string {
  if (!vatIsInUse(row)) return 'border-[#b8d9cb] bg-white'
  return index % 2 === 0 ? 'border-[#e5eae7] bg-[#fafcfb]' : 'border-[#e5eae7] bg-[#f8f9f8]'
}

export interface VatListFilters {
  q: string
  status: VatStatusFilter
  usage: VatUsageFilter
  sort: VatSort
}

const DEFAULT_FILTERS: VatListFilters = { q: '', status: 'all', usage: 'all', sort: 'percentage' }

/** Filter by name/percentage, status, and usage, then sort. Default sort is percentage descending. */
export function filterVatRates(rows: StaffRow[], filters: Partial<VatListFilters> = {}): StaffRow[] {
  const { q, status, usage, sort } = { ...DEFAULT_FILTERS, ...filters }
  const term = q.trim().toLowerCase()
  const matched = rows.filter((row) => {
    if (status === 'active' && !vatIsActive(row)) return false
    if (status === 'inactive' && vatIsActive(row)) return false
    if (usage === 'in-use' && !vatIsInUse(row)) return false
    if (usage === 'unused' && vatIsInUse(row)) return false
    if (!term) return true
    const name = staffStr(row, 'name', '').toLowerCase()
    const percent = formatVatPercent(vatPercentage(row)).toLowerCase()
    return name.includes(term) || percent.includes(term) || String(vatPercentage(row)).includes(term)
  })
  return matched.sort((a, b) => {
    if (sort === 'name') return staffStr(a, 'name').localeCompare(staffStr(b, 'name'))
    if (sort === 'usage') {
      const usageDelta = vatProductCount(b) + vatOrderLineCount(b) - (vatProductCount(a) + vatOrderLineCount(a))
      if (usageDelta) return usageDelta
    }
    return vatPercentage(b) - vatPercentage(a)
  })
}
