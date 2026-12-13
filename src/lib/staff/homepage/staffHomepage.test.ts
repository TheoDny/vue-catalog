import { describe, expect, it } from 'vitest'
import {
  HOMEPAGE_SLOT_LIMIT,
  homepageCarouselItems,
  homepageSelectionsDescription,
  homepageSelectionItems,
  homepageShopLabel,
  homepageDragShouldStart,
  homepageHeroFromRow,
  homepageSlideCopy,
  homepageWarnings,
  isSelectionDisplayable,
  mergeHomepageOrder,
  moveHomepageItem,
  SELECTIONS_DESCRIPTION_MAX,
  selectionProductId,
  slideFileName,
} from './staffHomepage'

describe('staff homepage helpers', () => {
  it('reads carousel and selections from nested or flat payloads', () => {
    expect(homepageCarouselItems({ carousel: { items: [{ id: 's1' }] } }).map((row) => row.id)).toEqual(['s1'])
    expect(homepageCarouselItems({ carousel: [{ id: 's2' }] }).map((row) => row.id)).toEqual(['s2'])
    expect(homepageSelectionItems({ selections: { items: [{ productId: 'p1' }] } }).map(selectionProductId)).toEqual([
      'p1',
    ])
    expect(homepageSelectionItems({ selectionProducts: [{ id: 'p2' }] }).map(selectionProductId)).toEqual(['p2'])
    expect(homepageSelectionsDescription({ selections: { description: 'Everyday picks' } })).toBe('Everyday picks')
    expect(homepageSelectionsDescription({ selectionsDescription: 'Staples' })).toBe('Staples')
    expect(homepageHeroFromRow({ hero: { kicker: 'K', title: 'T', ctaLabel: 'Go', ctaHref: '/catalog' } })).toEqual({
      kicker: 'K',
      title: 'T',
      ctaLabel: 'Go',
      ctaHref: '/catalog',
    })
    expect(homepageSlideCopy({ href: '/catalog', kicker: 'IN', title: 'Audio', ctaLabel: 'Shop' })).toEqual({
      href: '/catalog',
      kicker: 'IN',
      title: 'Audio',
      ctaLabel: 'Shop',
    })
  })

  it('keeps hidden selection products and surfaces them as warnings', () => {
    const hidden = { productId: 'mug', displayable: false }
    expect(isSelectionDisplayable(hidden)).toBe(false)
    expect(homepageWarnings({ selections: [hidden] })).toHaveLength(1)
    expect(homepageWarnings({ warnings: [{ code: 'HIDDEN' }], selections: [hidden] })).toHaveLength(1)
  })

  it('names slides from fileName or imageUrl and labels shop CTAs from category hrefs', () => {
    expect(slideFileName({ fileName: 'autumn-pantry.webp' })).toBe('autumn-pantry.webp')
    expect(slideFileName({ imageUrl: 'https://cdn.example/slides/home-refresh.webp?w=800' })).toBe('home-refresh.webp')
    expect(homepageShopLabel('/catalog?category=pantry')).toBe('Shop pantry')
    expect(homepageShopLabel('/')).toBe('Shop')
  })

  it('caps slots at 8', () => {
    expect(HOMEPAGE_SLOT_LIMIT).toBe(8)
    expect(SELECTIONS_DESCRIPTION_MAX).toBe(64)
  })

  it('reorders carousel and selection ids and keeps local order when the API set changes', () => {
    expect(moveHomepageItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
    expect(moveHomepageItem(['a', 'b'], 0, 0)).toEqual(['a', 'b'])
    expect(mergeHomepageOrder(['b', 'a', 'gone'], ['a', 'b', 'c'])).toEqual(['b', 'a', 'c'])
    const event = new Event('dragstart') as DragEvent
    Object.defineProperty(event, 'target', { value: document.createElement('div') })
    Object.defineProperty(event, 'dataTransfer', { value: { setData: () => undefined, effectAllowed: '' } })
    expect(homepageDragShouldStart(event)).toBe(true)
  })
})
