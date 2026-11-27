import { api } from '@/api/client'
import type { Page } from '@/api/types'

export interface CategoryNode {
  id: string
  name: string
  slug: string
  children?: CategoryNode[]
}

export interface ProductSummary {
  id: string
  name: string
  brand: string
  priceTtc: number
  imageUrl?: string | null
  stockQuantity?: number
  slug?: string
}

export interface HomePayload {
  topLevelCategories: CategoryNode[]
  carousel: { id: string; imageUrl: string; href: string }[]
  selections: { description: string; products: ProductSummary[] }
}

export function getCategories(): Promise<{ items: CategoryNode[] }> {
  return api('/categories')
}

export function getHome(): Promise<HomePayload> {
  return api('/home')
}

export function getCatalogProducts(query: string): Promise<Page<ProductSummary>> {
  return api(`/catalog/products${query}`)
}

export function getProduct(productId: string): Promise<ProductSummary & { descriptionHtml?: string; categoryPath?: CategoryNode[] }> {
  return api(`/catalog/products/${productId}`)
}
