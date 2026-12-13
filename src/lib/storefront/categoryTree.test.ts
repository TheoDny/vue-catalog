import { describe, expect, it } from 'vitest'
import { descendantLeafSlugs, findCategoryPath } from '@/lib/storefront/categoryTree'
import type { CategoryNode } from '@/api/storefront'

const tree: CategoryNode[] = [
  {
    id: '1',
    name: 'Home',
    slug: 'home',
    children: [
      {
        id: '2',
        name: 'Kitchen',
        slug: 'kitchen',
        children: [
          { id: '3', name: 'Cookware', slug: 'cookware' },
          { id: '4', name: 'Tableware', slug: 'tableware' },
        ],
      },
    ],
  },
]

describe('categoryTree', () => {
  it('walks slug path from top to leaf', () => {
    expect(findCategoryPath(tree, 'cookware').map((node) => node.slug)).toEqual(['home', 'kitchen', 'cookware'])
  })

  it('lists every leaf under a parent type', () => {
    expect(descendantLeafSlugs(tree, 'home')).toEqual(['cookware', 'tableware'])
    expect(descendantLeafSlugs(tree, 'cookware')).toEqual(['cookware'])
  })
})
