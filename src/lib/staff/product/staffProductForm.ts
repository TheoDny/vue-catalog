import { leafCategories } from '@/lib/storefront/leafCategories'
import { categoryPath } from '@/lib/staff/category/staffCategoryTree'
import { staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** Max product images the staff API accepts (`sort_order` 0–2). */
export const PRODUCT_IMAGE_MAX = 3

/** JPEG / PNG / WebP only — matches POST `/staff/products/{id}/images`. */
export const PRODUCT_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

export type CategoryLeafOption = {
  id: string
  /** Full `Top › Mid › Leaf` path shown in the trigger. */
  label: string
  top: string
  mid: string
  leaf: string
}

export type CategoryLeafGroup = {
  top: string
  options: CategoryLeafOption[]
}

/** Level-3 leaves with ancestor names so the picker can show top and subtype. */
export function categoryLeafOptions(roots: StaffRow[]): CategoryLeafOption[] {
  return leafCategories(roots).map((leaf) => {
    const id = staffStr(leaf, 'id', '')
    const path = categoryPath(roots, id)
    const names = path.map((node) => staffStr(node, 'name', '')).filter((name) => name && name !== '—')
    return {
      id,
      label: names.join(' › ') || staffStr(leaf, 'name', ''),
      top: names[0] ?? '',
      mid: names[1] ?? '',
      leaf: names[2] ?? staffStr(leaf, 'name', ''),
    }
  })
}

/** Group leaves under their level-1 (top) category. */
export function categoryLeafGroups(options: CategoryLeafOption[]): CategoryLeafGroup[] {
  const map = new Map<string, CategoryLeafOption[]>()
  for (const option of options) {
    const key = option.top || 'Other'
    const list = map.get(key) ?? []
    list.push(option)
    map.set(key, list)
  }
  return [...map.entries()].map(([top, grouped]) => ({ top, options: grouped }))
}

/** Public URL from a staff image row. */
export function productImageUrl(image: StaffRow): string {
  const url = staffStr(image, 'url', '')
  if (url && url !== '—') return url
  return staffStr(image, 'imageUrl', '')
}

/** File name from API fields or the last URL segment. */
export function productImageFileName(image: StaffRow): string {
  for (const key of ['fileName', 'filename', 'originalName'] as const) {
    const value = staffStr(image, key, '')
    if (value && value !== '—') return value
  }
  const url = productImageUrl(image)
  if (!url || url === '—') return 'image'
  try {
    const path = new URL(url, 'http://local.invalid').pathname
    return decodeURIComponent(path.split('/').filter(Boolean).pop() || 'image')
  } catch {
    return 'image'
  }
}

/** Short format label from the file name. */
export function productImageFormat(image: StaffRow): string {
  const name = productImageFileName(image).toLowerCase()
  if (name.endsWith('.webp')) return 'WebP'
  if (name.endsWith('.png')) return 'PNG'
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'JPEG'
  return 'Image'
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** `WebP · 1080 × 1080 · 184 KB` — omits missing size/dimensions. */
export function productImageMeta(image: StaffRow): string {
  const parts = [productImageFormat(image)]
  const width = Number(image.width ?? 0)
  const height = Number(image.height ?? 0)
  if (width > 0 && height > 0) parts.push(`${width} × ${height}`)
  const bytes = Number(image.sizeBytes ?? image.bytes ?? 0)
  if (bytes > 0) parts.push(formatBytes(bytes))
  return parts.join(' · ')
}

/** Move one item in a list (drag-and-drop). */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return items
  const next = [...items]
  const [item] = next.splice(from, 1)
  if (item === undefined) return items
  next.splice(to, 0, item)
  return next
}

/** Move one image id in the current order (drag-and-drop). */
export function moveImageId(ids: string[], from: number, to: number): string[] {
  return moveItem(ids, from, to)
}

/** Put a newly uploaded image in the slot of the one it replaced. */
export function replaceImageOrder(ids: string[], oldId: string, newId: string): string[] {
  return ids.map((id) => (id === oldId ? newId : id))
}

/** Publish needs ≥1 image and a leaf category (API `PUBLISH_REQUIREMENTS`). */
export function publishRequirementsMet(imageCount: number, categoryId: string): boolean {
  return imageCount > 0 && Boolean(categoryId)
}

/** Local image slot until Save changes (file is uploaded only then). */
export type DraftProductImage = {
  key: string
  id?: string
  url: string
  file?: File
  fileName: string
  sizeBytes?: number
  width?: number
  height?: number
}

/** Copy server image rows into editable draft slots. */
export function serverImagesToDraft(rows: StaffRow[]): DraftProductImage[] {
  return rows.map((row, index) => {
    const id = staffStr(row, 'id', '')
    return {
      key: id && id !== '—' ? id : `img-${index}`,
      id: id && id !== '—' ? id : undefined,
      url: productImageUrl(row),
      fileName: productImageFileName(row),
      sizeBytes: Number(row.sizeBytes ?? row.bytes ?? 0) || undefined,
      width: Number(row.width ?? 0) || undefined,
      height: Number(row.height ?? 0) || undefined,
    }
  })
}

/** Build a preview slot from a picked JPEG/PNG/WebP file. */
export function fileToDraftImage(file: File): DraftProductImage {
  return {
    key: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    url: URL.createObjectURL(file),
    file,
    fileName: file.name,
    sizeBytes: file.size,
  }
}

/** Drop a blob: preview URL after the slot is removed or replaced. */
export function revokeDraftImageUrl(image: DraftProductImage): void {
  if (image.file && image.url.startsWith('blob:')) URL.revokeObjectURL(image.url)
}

export type ImageSavePlan = {
  deleteIds: string[]
  /** Draft indexes that are new files — POST `/images` only for these. */
  uploadIndexes: number[]
}

/**
 * Diff server ids vs the draft: DELETE removed ids and POST new `File`s on Save.
 * Reorder is a separate PUT `/images/order` — see `needsImageOrderPut`.
 */
export function planImageSave(originalIds: string[], draft: DraftProductImage[]): ImageSavePlan {
  const kept = new Set(draft.map((item) => item.id).filter((id): id is string => Boolean(id)))
  const deleteIds = originalIds.filter((id) => !kept.has(id))
  const uploadIndexes = draft
    .map((item, index) => (item.file instanceof File ? index : -1))
    .filter((index) => index >= 0)
  return { deleteIds, uploadIndexes }
}

/**
 * After deletes and uploads, the API keeps remaining images in their old relative
 * order and appends each POST. PUT `/{productId}/images/order` `{ imageIds }`
 * only when that permutation is not already the draft order (first id = primary).
 */
export function needsImageOrderPut(originalIds: string[], deleteIds: string[], finalIds: string[]): boolean {
  if (finalIds.length < 2) return false
  const deleted = new Set(deleteIds)
  const remaining = originalIds.filter((id) => !deleted.has(id))
  const appended = finalIds.filter((id) => !remaining.includes(id))
  const serverOrder = [...remaining, ...appended]
  return serverOrder.some((id, index) => id !== finalIds[index])
}

export type SupplierSavePlan = {
  linkIds: string[]
  unlinkIds: string[]
}

/** Diff linked suppliers; PUT/DELETE only on Save changes. */
export function planSupplierSave(originalIds: string[], draftIds: string[]): SupplierSavePlan {
  const original = new Set(originalIds)
  const draft = new Set(draftIds)
  return {
    linkIds: draftIds.filter((id) => !original.has(id)),
    unlinkIds: originalIds.filter((id) => !draft.has(id)),
  }
}
