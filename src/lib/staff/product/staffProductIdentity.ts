import { staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

function optionalUrl(value: unknown): string | undefined {
  return typeof value === 'string' && value && value !== '—' ? value : undefined
}

/**
 * Catalog thumbnail from a product or line snapshot
 * (`primaryImageUrl`, `imageUrl`, `thumbnailUrl`, `url`, or `images[0]`).
 */
export function staffProductThumbUrl(row: StaffRow | undefined): string | undefined {
  if (!row) return undefined
  const direct =
    optionalUrl(row.primaryImageUrl) ?? optionalUrl(row.imageUrl) ?? optionalUrl(row.thumbnailUrl) ?? optionalUrl(row.url)
  if (direct) return direct
  const images = row.images
  if (!Array.isArray(images) || !images[0]) return undefined
  const first = images[0]
  if (typeof first === 'string') return optionalUrl(first)
  if (first && typeof first === 'object') {
    const item = first as StaffRow
    return optionalUrl(item.url) ?? optionalUrl(item.imageUrl) ?? optionalUrl(item.primaryImageUrl)
  }
  return undefined
}

/** Brand label for product lists; empty when the API omitted it. */
export function staffProductBrand(row: StaffRow | undefined): string {
  const brand = staffStr(row, 'brand', '')
  return brand && brand !== '—' ? brand : ''
}

/** Product or frozen-line display name. */
export function staffProductName(row: StaffRow | undefined, fallback = ''): string {
  const name = staffStr(row, 'name', staffStr(row, 'productName', fallback))
  return name === '—' ? fallback : name
}

/** Option row for product pickers and multi-select filters. */
export type StaffProductPickerOption = {
  value: string
  label: string
  brand?: string
  imageUrl?: string
}

/** Map a catalog row to a picker option with name, brand, and thumbnail. */
export function staffProductPickerOption(row: StaffRow): StaffProductPickerOption {
  const id = staffStr(row, 'id', staffStr(row, 'productId', ''))
  const sku = staffStr(row, 'sku', '')
  const name = staffProductName(row, sku && sku !== '—' ? sku : id)
  return {
    value: id,
    label: name,
    brand: staffProductBrand(row) || undefined,
    imageUrl: staffProductThumbUrl(row),
  }
}

/** Drop catalog rows whose `id` / `productId` is already taken. */
export function staffProductsExcluding(catalog: StaffRow[], excludedIds: Iterable<string>): StaffRow[] {
  const taken = new Set(excludedIds)
  return catalog.filter((item) => {
    const id = staffStr(item, 'id', staffStr(item, 'productId', ''))
    return Boolean(id) && id !== '—' && !taken.has(id)
  })
}
