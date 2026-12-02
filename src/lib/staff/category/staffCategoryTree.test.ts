import { describe, expect, it } from 'vitest'
import {
  canAddCategoryChild,
  canDeleteCategory,
  categoryChildren,
  categoryPath,
  findCategoryByName,
} from './staffCategoryTree'

const leaf = { id: 'l1', name: 'Pantry staples', productCount: 18, children: [] }
const mid = { id: 'c1', name: 'Food & Pantry', children: [leaf] }
const top = { id: 't1', name: 'Grocery', children: [mid] }

describe('staffCategoryTree', () => {
  it('reads nested children', () => {
    expect(categoryChildren(top).map((n) => n.name)).toEqual(['Food & Pantry'])
  })

  it('blocks a fourth level', () => {
    expect(canAddCategoryChild(0)).toBe(true)
    expect(canAddCategoryChild(1)).toBe(true)
    expect(canAddCategoryChild(2)).toBe(false)
  })

  it('blocks delete while children or products remain', () => {
    expect(canDeleteCategory(top)).toBe(false)
    expect(canDeleteCategory(leaf)).toBe(false)
    expect(canDeleteCategory({ id: 'empty', children: [], productCount: 0 })).toBe(true)
  })

  it('returns the path to a leaf', () => {
    expect(categoryPath([top], 'l1').map((n) => n.name)).toEqual(['Grocery', 'Food & Pantry', 'Pantry staples'])
  })

  it('finds a sibling by name after create', () => {
    expect(findCategoryByName([top], 'c1', 'Pantry staples')?.id).toBe('l1')
    expect(findCategoryByName([top], '', 'Grocery')?.id).toBe('t1')
  })
})
