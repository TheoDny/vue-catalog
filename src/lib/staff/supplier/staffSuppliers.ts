import { StaffKpiItem } from '@/components/staff/StaffKpiGrid.vue'
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** How many supplier cards show before "View all". */
export const SUPPLIER_PREVIEW_LIMIT = 4

const AVATAR_TONES = [
  { avatar: 'bg-[#d9eee6] text-primary', pill: 'bg-[#e7f3ee] text-primary' },
  { avatar: 'bg-[#e8eaf7] text-[#4b5296]', pill: 'bg-[#eef5f0] text-primary' },
  { avatar: 'bg-[#fdebd8] text-[#a65317]', pill: 'bg-[#fff3e8] text-[#a65317]' },
  { avatar: 'bg-[#e5f0f7] text-[#276582]', pill: 'bg-[#edf5f8] text-[#276582]' },
] as const

/** Two-letter mark from the supplier name (NG, HF). */
export function supplierInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => /[A-Za-z0-9]/.test(part))
  if (parts.length >= 2) {
    return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase()
  }
  return name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?'
}

/** Avatar and product-count pill classes cycling through the desktop mock tones. */
export function supplierTone(index: number): (typeof AVATAR_TONES)[number] {
  return AVATAR_TONES[Math.abs(index) % AVATAR_TONES.length]!
}

/** Linked-product count (`productCount` / `linkedProductCount` / nested `products`). */
export function supplierProductCount(row: StaffRow): number {
  return (
    staffNum(row, 'productCount') ||
    staffNum(row, 'linkedProductCount') ||
    (Array.isArray(row.products) ? row.products.length : 0) ||
    (Array.isArray(row.linkedProducts) ? row.linkedProducts.length : 0)
  )
}

/** Overlay GET /staff/suppliers/{id} onto a list row (list DTO has no description or count). */
export function enrichSupplierListRow(listRow: StaffRow, detail?: StaffRow): StaffRow {
  if (!detail) return listRow
  return {
    ...listRow,
    ...detail,
    productCount: supplierProductCount({ ...listRow, ...detail }),
  }
}

/** Up to three leaf categories from linked catalog rows. */
export function supplierCategoriesFromProducts(products: StaffRow[]): string {
  const names: string[] = []
  const seen = new Set<string>()
  for (const product of products) {
    const path = staffStr(product, 'categoryPath', '')
    if (!path || path === '—') continue
    const leaf = path
      .split(/[›>/]/)
      .map((part) => part.trim())
      .filter(Boolean)
      .at(-1)
    if (!leaf || seen.has(leaf)) continue
    seen.add(leaf)
    names.push(leaf)
    if (names.length === 3) break
  }
  return names.join('  -  ')
}

/** Category chips under the name (`categories`, `categoryNames`, or a joined `categoryHint`). */
export function supplierCategoryHint(row: StaffRow): string {
  const hint = staffStr(row, 'categoryHint', '')
  if (hint && hint !== '—') return hint
  const raw = row.categories ?? row.categoryNames
  if (Array.isArray(raw)) {
    return raw
      .map((item) => (typeof item === 'string' ? item : staffStr(item as StaffRow, 'name', '')))
      .filter((name) => name && name !== '—')
      .join('  -  ')
  }
  return ''
}

/** Name/description search, then most linked products first. */
export function filterSuppliers(rows: StaffRow[], q = ''): StaffRow[] {
  const term = q.trim().toLowerCase()
  const matched = term
    ? rows.filter((row) => {
        const name = staffStr(row, 'name', '').toLowerCase()
        const description = staffStr(row, 'description', '').toLowerCase()
        return name.includes(term) || description.includes(term)
      })
    : [...rows]
  return matched.sort((a, b) => {
    const countDelta = supplierProductCount(b) - supplierProductCount(a)
    if (countDelta) return countDelta
    return staffStr(a, 'name').localeCompare(staffStr(b, 'name'))
  })
}

/** KPI totals for the supplier coverage page. */
export function supplierCoverageKpis(input: {
  supplierCount: number
  linkedProductCount: number
  unassignedCount: number
}): StaffKpiItem[] {
  const unassigned = input.unassignedCount
  return [
    { 
      label: 'SUPPLIERS', 
      value: input.supplierCount, 
      hint: 'in the network', 
      dotClass: 'bg-primary', 
      bgClass: 'bg-primary/10'
    },
    { 
      label: 'LINKED PRODUCTS', 
      value: input.linkedProductCount, 
      hint: 'with a supplier', 
      dotClass: 'bg-[#64748b]',
      bgClass: 'bg-[#64748b]/10'
    },
    { 
      label: 'NO SUPPLIER', 
      value: unassigned, 
      hint: 'cannot restock', 
      dotClass: 'bg-[#b42318]',
      bgClass: 'bg-[#b42318]/10'
    },
    { 
      label: 'NEEDS ATTENTION', 
      value: unassigned, 
      hint: 'unassigned products', 
      dotClass: 'bg-[#d97706]',
      bgClass: 'bg-[#d97706]/10'
    },
  ]
}

/** Product names for the needs-attention footer. */
export function unassignedProductNames(rows: StaffRow[]): string[] {
  return rows.map((row) => staffStr(row, 'name', staffStr(row, 'sku', ''))).filter((name) => name !== '—')
}

/** Unique name + description 1–2000, matching POST /staff/suppliers. */
export function supplierCreateValid(name: string, description: string): boolean {
  const trimmedName = name.trim()
  const trimmedDescription = description.trim()
  return trimmedName.length >= 1 && trimmedName.length <= 120 && trimmedDescription.length >= 1 && description.length <= 2000
}
