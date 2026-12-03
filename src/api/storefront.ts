import { api } from '@/api/client'
import type { Page } from '@/api/types'

export interface CategoryNode {
  id: string
  name: string
  slug: string
  children?: CategoryNode[]
}

export interface CategorySummary {
  id: string
  name: string
  description: string
  slug: string
}

export interface ProductSummary {
  id: string
  name: string
  brand: string
  priceTtc: number
  /** Some payloads still send this; catalog JSON uses `primaryImageUrl`. */
  imageUrl?: string | null
  primaryImageUrl?: string | null
  stockQuantity?: number
  slug?: string
}

/** Public catalog image URL from either API field name. */
export function productImageUrl(product: Pick<ProductSummary, 'imageUrl' | 'primaryImageUrl'>): string | undefined {
  return product.imageUrl ?? product.primaryImageUrl ?? undefined
}

/** Empty-hero fallback copy when staff left Home hero fields blank. */
export const DEFAULT_HOME_HERO = {
  kicker: 'MADE FOR REAL LIFE',
  title: 'Useful things, chosen with care.',
  ctaLabel: 'Shop catalog',
  ctaHref: '/catalog',
} as const

export interface HomeHero {
  kicker: string
  title: string
  ctaLabel: string
  ctaHref: string
}

export interface HomeCarouselSlide {
  id: string
  imageUrl: string
  href: string
  kicker?: string
  title?: string
  ctaLabel?: string
}

export interface HomePayload {
  topLevelCategories: CategorySummary[]
  hero?: HomeHero
  carousel: HomeCarouselSlide[]
  selections: { description: string; products: ProductSummary[] }
}

export function getCategories(): Promise<{ items: CategoryNode[] }> {
  return api('/categories')
}

export function getHome(): Promise<HomePayload> {
  return api('/home')
}

export interface BrandFacet {
  value: string
  count: number
}

export interface CatalogPage extends Page<ProductSummary> {
  facets?: {
    brands?: BrandFacet[]
  }
}

/** Brand checkbox labels from the catalog payload (full filter match, not the current page only). */
export function catalogBrandNames(page: CatalogPage | undefined): string[] {
  return (page?.facets?.brands ?? []).map((facet) => facet.value).filter(Boolean)
}

export function getCatalogProducts(query: string): Promise<CatalogPage> {
  return api(`/catalog/products${query}`)
}

export function getProduct(productId: string): Promise<
  ProductSummary & {
    descriptionHtml?: string
    categoryPath?: CategoryNode[]
    images?: { url: string; sortOrder?: number }[]
  }
> {
  return api(`/catalog/products/${productId}`)
}
