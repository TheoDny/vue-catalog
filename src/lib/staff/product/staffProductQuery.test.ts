import { describe, expect, it } from 'vitest'
import { staffProductsQuery } from './staffProductQuery'

describe('staffProductsQuery', () => {
  it('maps q, category, published, stock, supplier', () => {
    expect(staffProductsQuery({ q: 'oat', category: 'pantry', published: 'false', stock: 'LOW', supplier: 'NONE' })).toBe(
      '?q=oat&category=pantry&published=false&stock=LOW&supplier=NONE&page=1',
    )
  })
})
