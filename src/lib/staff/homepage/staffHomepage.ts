import type { HomeHero } from '@/api/storefront'
import { staffList, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** Max carousel slides and Our selections products on Home. */
export const HOMEPAGE_SLOT_LIMIT = 8

/** Max length of the Our selections description sent to PATCH `/staff/homepage`. */
export const SELECTIONS_DESCRIPTION_MAX = 64

/** Max length of hero / slide kicker (eyebrow) copy. */
export const HOMEPAGE_KICKER_MAX = 40

/** Max length of hero / slide headline copy. */
export const HOMEPAGE_TITLE_MAX = 80

/** Max length of hero / slide button labels. */
export const HOMEPAGE_CTA_MAX = 32

export interface HomepageSlideCopy {
  href: string
  kicker: string
  title: string
  ctaLabel: string
}

function nestedList(value: unknown, itemKey = 'items'): StaffRow[] | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  if (!(itemKey in value)) return null
  return staffList(value as StaffRow, itemKey)
}

/** Carousel rows from a flat array or `{ items }`. */
export function homepageCarouselItems(row: StaffRow): StaffRow[] {
  return nestedList(row.carousel) ?? staffList(row, 'carousel')
}

/** Selection rows from a flat array, `{ items }`, or `selectionProducts`. */
export function homepageSelectionItems(row: StaffRow): StaffRow[] {
  const nested = nestedList(row.selections)
  if (nested) return nested
  const list = staffList(row, 'selections')
  return list.length ? list : staffList(row, 'selectionProducts')
}

/** Hero copy from nested `hero` or flat `heroKicker` / `heroTitle` fields. */
export function homepageHeroFromRow(row: StaffRow): HomeHero {
  const nested = row.hero
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    const hero = nested as StaffRow
    return {
      kicker: staffStr(hero, 'kicker', ''),
      title: staffStr(hero, 'title', ''),
      ctaLabel: staffStr(hero, 'ctaLabel', ''),
      ctaHref: staffStr(hero, 'ctaHref', '/catalog'),
    }
  }
  return {
    kicker: staffStr(row, 'heroKicker', ''),
    title: staffStr(row, 'heroTitle', ''),
    ctaLabel: staffStr(row, 'heroCtaLabel', ''),
    ctaHref: staffStr(row, 'heroCtaHref', '/catalog'),
  }
}

/** Overlay copy on a staff carousel row. */
export function homepageSlideCopy(slide: StaffRow): HomepageSlideCopy {
  return {
    href: staffStr(slide, 'href', '/'),
    kicker: staffStr(slide, 'kicker', ''),
    title: staffStr(slide, 'title', ''),
    ctaLabel: staffStr(slide, 'ctaLabel', ''),
  }
}

/** Description from nested `selections.description` or `selectionsDescription`. */
export function homepageSelectionsDescription(row: StaffRow): string {
  const nested = row.selections
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    return staffStr(nested as StaffRow, 'description', staffStr(row, 'selectionsDescription', ''))
  }
  return staffStr(row, 'selectionsDescription', '')
}

/** API `warnings` or selection rows that are no longer storefront-displayable. */
export function homepageWarnings(row: StaffRow): StaffRow[] {
  const raw = row.warnings
  if (Array.isArray(raw) && raw.length) return raw as StaffRow[]
  return homepageSelectionItems(row).filter((item) => !isSelectionDisplayable(item))
}

/** Product id on a selection row (`productId` or `id`). */
export function selectionProductId(item: StaffRow): string {
  return staffStr(item, 'productId', staffStr(item, 'id'))
}

/** False only when the API marks the configured product as hidden. */
export function isSelectionDisplayable(item: StaffRow): boolean {
  return item.displayable !== false
}

/** File name from `fileName` / `filename` or the last path segment of `imageUrl`. */
export function slideFileName(slide: StaffRow): string {
  const named = staffStr(slide, 'fileName', staffStr(slide, 'filename'))
  if (named !== '—') return named
  const url = staffStr(slide, 'imageUrl', '')
  if (!url || url === '—') return 'Slide image'
  const path = url.split('?')[0] ?? url
  const last = path.split('/').filter(Boolean).pop()
  if (!last || last === '—') return 'Slide image'
  try {
    return decodeURIComponent(last)
  } catch {
    return last
  }
}

/** True when a homepage row drag may start (ignore Edit/Remove buttons). */
export function homepageDragShouldStart(event: DragEvent): boolean {
  const target = event.target
  if (target instanceof HTMLElement && target.closest('button') && !target.closest('[data-drag-handle]')) {
    event.preventDefault()
    return false
  }
  event.dataTransfer?.setData('text/plain', 'move')
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
  return true
}

/** Move one carousel slide or selection id (drag). */
export function moveHomepageItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return items
  const next = [...items]
  const [item] = next.splice(from, 1)
  if (item === undefined) return items
  next.splice(to, 0, item)
  return next
}

/** Keep local carousel order when the API set of slide ids changes. */
export function mergeHomepageOrder(current: string[], incoming: string[]): string[] {
  const keep = current.filter((id) => incoming.includes(id))
  const added = incoming.filter((id) => !keep.includes(id))
  return [...keep, ...added]
}

/** Shop CTA label derived from an internal carousel href. */
export function homepageShopLabel(href: string): string {
  const match = /[?&]category=([^&]+)/.exec(href)
  if (!match?.[1]) return 'Shop'
  try {
    return `Shop ${decodeURIComponent(match[1]).replace(/-/g, ' ')}`
  } catch {
    return 'Shop'
  }
}
