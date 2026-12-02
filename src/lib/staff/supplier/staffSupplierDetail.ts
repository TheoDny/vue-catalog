import { StaffKpiItem } from '@/components/staff/StaffKpiGrid.vue'
import { staffList, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffDateTime } from '@/lib/staff/restock/restockDisplay'

/** Product UUID from a linked-product row (`id` or `productId`). */
export function supplierProductId(row: StaffRow): string {
  const id = staffStr(row, 'id', '')
  if (id && id !== '—') return id
  return staffStr(row, 'productId', '')
}

function optionalUrl(row: StaffRow, key: string): string | undefined {
  const value = row[key]
  return typeof value === 'string' && value ? value : undefined
}

/** Catalog thumbnail from staff product JSON (`primaryImageUrl`, then `imageUrl` / `url`). */
export function supplierProductImageUrl(row: StaffRow): string | undefined {
  return optionalUrl(row, 'primaryImageUrl') ?? optionalUrl(row, 'imageUrl') ?? optionalUrl(row, 'url')
}

/** Leaf/path label (`categoryPath`, else `leafCategory` / `categoryName`). */
export function supplierProductCategory(row: StaffRow): string {
  const path = row.categoryPath
  if (Array.isArray(path)) {
    return path
      .map((item) => (typeof item === 'string' ? item : staffStr(item as StaffRow, 'name', '')))
      .filter((name) => name && name !== '—')
      .join(' › ')
  }
  const label = staffStr(row, 'categoryPath', '')
  if (label && label !== '—') return label.replace(/\s*\/\s*/g, ' › ')
  return staffStr(row, 'leafCategory', staffStr(row, 'categoryName', '—'))
}

/** Catalog visibility line under the product name. */
export function supplierProductVisibility(row: StaffRow): string {
  if (row.published === false || row.visible === false || row.hidden === true) return 'hidden from catalog'
  if (row.published === true || row.visible === true) return 'visible in catalog'
  return ''
}

/** Exact on-hand units (`stockQuantity` / `stock`). */
export function supplierProductStock(row: StaffRow): number {
  return staffNum(row, 'stockQuantity') || staffNum(row, 'stock')
}

/** Overlay list-row fields (image, stock, path) onto the supplier's thin `products[]`. */
export function mergeSupplierProducts(linked: StaffRow[], catalog: StaffRow[]): StaffRow[] {
  const byId = new Map(catalog.map((item) => [staffStr(item, 'id'), item]))
  const seen = new Set<string>()
  const merged: StaffRow[] = []
  for (const item of linked) {
    const id = supplierProductId(item)
    if (!id || id === '—') continue
    seen.add(id)
    merged.push({ ...item, ...(byId.get(id) ?? {}), id })
  }
  for (const item of catalog) {
    const id = staffStr(item, 'id')
    if (!seen.has(id)) merged.push(item)
  }
  return merged
}

/** Linked products on the detail DTO (`products` or `linkedProducts`). */
export function supplierLinkedRows(row: StaffRow): StaffRow[] {
  const products = staffList(row, 'products')
  return products.length ? products : staffList(row, 'linkedProducts')
}

/** Coverage KPIs for one supplier's linked products. */
export function supplierDetailKpis(products: StaffRow[]): StaffKpiItem[] {
  let visible = 0
  let hidden = 0
  let stock = 0
  for (const product of products) {
    stock += supplierProductStock(product)
    if (supplierProductVisibility(product) === 'hidden from catalog') hidden += 1
    else if (supplierProductVisibility(product) === 'visible in catalog') visible += 1
  }
  return [
    { label: 'LINKED PRODUCTS',
      value: products.length, 
      hint: 'on this supplier', 
      dotClass: 'bg-primary',
      bgClass: 'bg-primary/10'
    },
    { label: 'STOCK ON HAND', 
      value: stock, 
      hint: 'exact units', 
      dotClass: 'bg-[#d97706]',
      bgClass: 'bg-[#d97706]/10'
    },
    { label: 'VISIBLE', 
      value: visible, 
      hint: 'in catalog', 
      dotClass: 'bg-[#64748b]',
      bgClass: 'bg-[#64748b]/10'
    },
    { label: 'HIDDEN', 
      value: hidden, 
      hint: 'staff only', 
      dotClass: 'bg-[#b42318]',
      bgClass: 'bg-[#b42318]/10'
    },
  ]
}

/** Products that can still be linked (not already on this supplier). */
export function linkableProducts(catalog: StaffRow[], linkedIds: Iterable<string>): StaffRow[] {
  const taken = new Set(linkedIds)
  return catalog.filter((item) => {
    const id = staffStr(item, 'id')
    return id !== '—' && !taken.has(id)
  })
}

/** Footer stamp; actor name is omitted when the API does not send it. */
export function supplierUpdatedCopy(row: StaffRow): string {
  const when = row.updatedAt ? staffDateTime(row.updatedAt) : ''
  const actor = staffStr(row, 'updatedByName', staffStr(row, 'updatedBy', ''))
  if (when && actor && actor !== '—') return `Last updated by ${actor} · ${when}`
  if (when) return `Last updated ${when}`
  return ''
}

/** Low-stock emphasis for the exact-stock column (1–5 units). */
export function supplierStockWarn(qty: number): boolean {
  return qty >= 1 && qty <= 5
}
