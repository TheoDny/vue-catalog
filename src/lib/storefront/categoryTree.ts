import type { CategoryNode } from '@/api/storefront'

/** Ancestors plus the node for `slug`, or `[]` if it is missing. */
export function findCategoryPath(nodes: CategoryNode[], slug: string): CategoryNode[] {
  if (!slug) return []
  for (const node of nodes) {
    if (node.slug === slug) return [node]
    const nested = findCategoryPath(node.children ?? [], slug)
    if (nested.length) return [node, ...nested]
  }
  return []
}

/** Level-3 leaves under `slug` (or `[slug]` when the node is already a leaf). */
export function descendantLeafSlugs(nodes: CategoryNode[], slug: string): string[] {
  const path = findCategoryPath(nodes, slug)
  const node = path.at(-1)
  if (!node) return []
  return leafSlugs(node)
}

function leafSlugs(node: CategoryNode): string[] {
  const children = node.children ?? []
  if (!children.length) return [node.slug]
  return children.flatMap(leafSlugs)
}
