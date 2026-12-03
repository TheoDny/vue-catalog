import { DEFAULT_HOME_HERO, type CategorySummary, type HomeHero, type HomePayload, type ProductSummary } from '@/api/storefront'
import { homepageSafeHref } from '@/lib/storefront/homepageHref'
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { HOMEPAGE_SLOT_LIMIT } from '@/lib/staff/homepage/staffHomepage'

/** Carousel slides for the storefront Home component. */
export function homepagePreviewCarousel(slides: StaffRow[]): HomePayload['carousel'] {
  return slides
    .map((slide) => ({
      id: staffStr(slide, 'id', ''),
      imageUrl: staffStr(slide, 'imageUrl', ''),
      href: homepageSafeHref(staffStr(slide, 'href', '/')),
      kicker: staffStr(slide, 'kicker', ''),
      title: staffStr(slide, 'title', ''),
      ctaLabel: staffStr(slide, 'ctaLabel', ''),
    }))
    .filter((slide) => Boolean(slide.id && slide.id !== '—' && slide.imageUrl && slide.imageUrl !== '—'))
}

/** Fill blank hero fields with the storefront fallback copy. */
export function homepageResolvedHero(hero: HomeHero | undefined): HomeHero {
  return {
    kicker: hero?.kicker.trim() || DEFAULT_HOME_HERO.kicker,
    title: hero?.title.trim() || DEFAULT_HOME_HERO.title,
    ctaLabel: hero?.ctaLabel.trim() || '',
    ctaHref: homepageSafeHref(hero?.ctaHref.trim() || DEFAULT_HOME_HERO.ctaHref),
  }
}

function optionalUrl(value: unknown): string | undefined {
  return typeof value === 'string' && value && value !== '—' ? value : undefined
}

/** Catalog thumbnail from staff or published Home product JSON. */
export function homepagePreviewImageUrl(row: StaffRow | undefined): string | undefined {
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

/** Map a staff product row to the storefront card shape. */
export function homepagePreviewProduct(row: StaffRow | undefined): ProductSummary | undefined {
  if (!row) return undefined
  const id = staffStr(row, 'id', '')
  if (!id || id === '—') return undefined
  const ttc = staffNum(row, 'priceTtc') || staffNum(row, 'ttc') || staffNum(row, 'price')
  const image = homepagePreviewImageUrl(row)
  return {
    id,
    name: staffStr(row, 'name', id),
    brand: staffStr(row, 'brand', ''),
    priceTtc: ttc,
    primaryImageUrl: image ?? null,
    imageUrl: image ?? null,
    stockQuantity: staffNum(row, 'stockQuantity'),
  }
}

/** Selections shown on Home: displayable products, max eight. */
export function homepagePreviewSelections(
  selectedIds: string[],
  isDisplayable: (id: string) => boolean,
  productById: (id: string) => StaffRow | undefined,
): ProductSummary[] {
  const products: ProductSummary[] = []
  for (const id of selectedIds) {
    if (!isDisplayable(id)) continue
    const product = homepagePreviewProduct(productById(id))
    if (product) products.push(product)
    if (products.length >= HOMEPAGE_SLOT_LIMIT) break
  }
  return products
}

/** Assemble HomePayload for the staff preview from editor draft + public categories. */
export function homepagePreviewHome(input: {
  categories: CategorySummary[]
  slides: StaffRow[]
  description: string
  selectedIds: string[]
  isDisplayable: (id: string) => boolean
  productById: (id: string) => StaffRow | undefined
  hero?: HomeHero
}): HomePayload {
  return {
    topLevelCategories: input.categories,
    hero: homepageResolvedHero(input.hero),
    carousel: homepagePreviewCarousel(input.slides),
    selections: {
      description: input.description,
      products: homepagePreviewSelections(input.selectedIds, input.isDisplayable, input.productById),
    },
  }
}

/** Preview mode never navigates or mutates the cart. */
export function homepagePreviewAllowsAction(preview: boolean): boolean {
  return !preview
}

/** Layout width of the storefront Home inside the staff preview (desktop, not the panel). */
export const HOMEPAGE_PREVIEW_DESKTOP_WIDTH = 1280

/** Layout width of the storefront Home inside the staff mobile preview. */
export const HOMEPAGE_PREVIEW_MOBILE_WIDTH = 390

export type HomepagePreviewViewport = 'desktop' | 'mobile'

/** Pixel width of a preview viewport. */
export function homepagePreviewFrameWidth(viewport: HomepagePreviewViewport): number {
  return viewport === 'mobile' ? HOMEPAGE_PREVIEW_MOBILE_WIDTH : HOMEPAGE_PREVIEW_DESKTOP_WIDTH
}

/** Scale a designed Home into the preview frame. Never upscale. */
export function homepagePreviewScale(frameWidth: number, layoutWidth = HOMEPAGE_PREVIEW_DESKTOP_WIDTH): number {
  if (frameWidth <= 0 || layoutWidth <= 0) return 1
  return Math.min(1, frameWidth / layoutWidth)
}
