import { describe, expect, it } from 'vitest'
import { leafCategories } from './leafCategories'

describe('leafCategories', () => {
  it('returns only level-3 nodes', () => {
    const tree = [
      {
        name: 'Grocery',
        level: 1,
        children: [
          {
            name: 'Drinks',
            level: 2,
            children: [{ id: 'leaf', name: 'Oat', level: 3, children: [] }],
          },
        ],
      },
    ]
    expect(leafCategories(tree).map((n) => n.name)).toEqual(['Oat'])
  })
})
