import { describe, expect, it } from 'vitest'
import {
  categoryLeafGroups,
  categoryLeafOptions,
  moveImageId,
  moveItem,
  needsImageOrderPut,
  planImageSave,
  planSupplierSave,
  productImageFileName,
  productImageFormat,
  productImageMeta,
  publishRequirementsMet,
  replaceImageOrder,
  type DraftProductImage,
} from './staffProductForm'

const tree = [
  {
    id: 'g',
    name: 'Grocery',
    level: 1,
    children: [
      {
        id: 'd',
        name: 'Drinks',
        level: 2,
        children: [{ id: 'leaf', name: 'Plant-based', level: 3, children: [] }],
      },
    ],
  },
  {
    id: 'p',
    name: 'Pantry',
    level: 1,
    children: [
      {
        id: 'o',
        name: 'Oils',
        level: 2,
        children: [{ id: 'olive', name: 'Olive', level: 3, children: [] }],
      },
    ],
  },
]

describe('staffProductForm', () => {
  it('builds leaf options with top and subtype path', () => {
    const options = categoryLeafOptions(tree)
    expect(options).toEqual([
      { id: 'leaf', label: 'Grocery › Drinks › Plant-based', top: 'Grocery', mid: 'Drinks', leaf: 'Plant-based' },
      { id: 'olive', label: 'Pantry › Oils › Olive', top: 'Pantry', mid: 'Oils', leaf: 'Olive' },
    ])
    expect(categoryLeafGroups(options).map((group) => group.top)).toEqual(['Grocery', 'Pantry'])
  })

  it('reads image file name and format from the public URL', () => {
    const image = { url: 'http://cdn/catalog/oat-drink-front.webp', width: 1080, height: 1080, sizeBytes: 184320 }
    expect(productImageFileName(image)).toBe('oat-drink-front.webp')
    expect(productImageFormat(image)).toBe('WebP')
    expect(productImageMeta(image)).toBe('WebP · 1080 × 1080 · 180 KB')
  })

  it('reorders and replaces image ids', () => {
    expect(moveImageId(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
    expect(replaceImageOrder(['a', 'b'], 'a', 'z')).toEqual(['z', 'b'])
  })

  it('plans image deletes and uploads without treating reorder as POST', () => {
    const draft: DraftProductImage[] = [
      { key: 'b', id: 'b', url: '/b', fileName: 'b.png' },
      { key: 'local', url: '/blob', fileName: 'n.png', file: new File(['x'], 'n.png') },
      { key: 'a', id: 'a', url: '/a', fileName: 'a.png' },
    ]
    expect(planImageSave(['a', 'b'], draft)).toEqual({
      deleteIds: [],
      uploadIndexes: [1],
    })
    expect(planImageSave(['a', 'b'], [
      { key: 'b', id: 'b', url: '/b', fileName: 'b.png' },
      { key: 'a', id: 'a', url: '/a', fileName: 'a.png' },
    ])).toEqual({ deleteIds: [], uploadIndexes: [] })
    expect(planImageSave(['a'], [{ key: 'gone', url: '/n', fileName: 'n.png' }]).deleteIds).toEqual(['a'])
  })

  it('puts /images/order only when draft order is not remaining-then-appended', () => {
    expect(needsImageOrderPut(['a', 'b'], [], ['b', 'a'])).toBe(true)
    expect(needsImageOrderPut(['a', 'b'], [], ['a', 'b'])).toBe(false)
    expect(needsImageOrderPut(['a', 'b'], [], ['a', 'b', 'c'])).toBe(false)
    expect(needsImageOrderPut(['a', 'b'], [], ['c', 'a', 'b'])).toBe(true)
    expect(needsImageOrderPut(['a'], [], ['a'])).toBe(false)
  })

  it('plans supplier link and unlink diffs', () => {
    expect(planSupplierSave(['s1', 's2'], ['s2', 's3'])).toEqual({ linkIds: ['s3'], unlinkIds: ['s1'] })
  })

  it('requires an image and a leaf before publish copy is met', () => {
    expect(publishRequirementsMet(0, 'leaf')).toBe(false)
    expect(publishRequirementsMet(1, '')).toBe(false)
    expect(publishRequirementsMet(1, 'leaf')).toBe(true)
  })
})
