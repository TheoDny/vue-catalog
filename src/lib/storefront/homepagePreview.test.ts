import { describe, expect, it } from 'vitest'
import {
  HOMEPAGE_PREVIEW_DESKTOP_WIDTH,
  HOMEPAGE_PREVIEW_MOBILE_WIDTH,
  homepagePreviewAllowsAction,
  homepagePreviewFrameWidth,
  homepagePreviewHome,
  homepagePreviewProduct,
  homepagePreviewScale,
  homepagePreviewSelections,
} from '@/lib/storefront/homepagePreview'

describe('homepage preview', () => {
  it('maps carousel slides and skips hidden selections', () => {
    const home = homepagePreviewHome({
      categories: [{ id: 'g', name: 'Grocery', slug: 'grocery', description: 'Food' }],
      slides: [
        { id: 's1', imageUrl: 'https://cdn.example/autumn.webp', href: '/catalog?category=pantry' },
        { id: 's2', imageUrl: '', href: '/catalog' },
      ],
      description: 'Everyday picks',
      selectedIds: ['oat', 'hidden', 'mug'],
      isDisplayable: (id) => id !== 'hidden',
      productById: (id) => {
        if (id === 'oat') return { id: 'oat', name: 'Organic oat granola', brand: 'Acre', priceTtc: 8.9 }
        if (id === 'hidden') return { id: 'hidden', name: 'Hidden mug', priceTtc: 12 }
        if (id === 'mug') return { id: 'mug', name: 'Stoneware mug', priceTtc: 24, primaryImageUrl: 'https://cdn.example/mug.png' }
        return undefined
      },
    })
    expect(home.topLevelCategories.map((cat) => cat.slug)).toEqual(['grocery'])
    expect(home.carousel.length).toBe(1)
    expect(home.carousel).toEqual([
      {
        id: 's1',
        imageUrl: 'https://cdn.example/autumn.webp',
        href: '/catalog?category=pantry',
        kicker: '',
        title: '',
        ctaLabel: '',
      },
    ])
    expect(home.hero?.ctaLabel).toBe('')
    expect(home.selections.description).toBe('Everyday picks')
    expect(home.selections.products.map((product) => product.id)).toEqual(['oat', 'mug'])
    expect(homepagePreviewProduct({ id: 'oat', name: 'Organic oat granola', priceTtc: 8.9 })?.priceTtc).toBe(8.9)
    expect(
      homepagePreviewProduct({
        id: 'mug',
        name: 'Mug',
        images: [{ url: 'https://cdn.example/mug.png' }],
      })?.primaryImageUrl,
    ).toBe('https://cdn.example/mug.png')
    expect(
      homepagePreviewSelections(['a', 'b'], () => true, () => undefined),
    ).toEqual([])
  })

  it('is inert and does not confirm shopper checkout', () => {
    expect(homepagePreviewAllowsAction(true)).toBe(false)
    expect(homepagePreviewAllowsAction(false)).toBe(true)
  })

  it('scales a desktop Home down to the preview frame and never up', () => {
    expect(HOMEPAGE_PREVIEW_DESKTOP_WIDTH).toBe(1280)
    expect(homepagePreviewScale(640)).toBe(0.5)
    expect(homepagePreviewScale(1280)).toBe(1)
    expect(homepagePreviewScale(1600)).toBe(1)
    expect(homepagePreviewScale(0)).toBe(1)
    expect(homepagePreviewFrameWidth('mobile')).toBe(HOMEPAGE_PREVIEW_MOBILE_WIDTH)
    expect(homepagePreviewScale(195, HOMEPAGE_PREVIEW_MOBILE_WIDTH)).toBe(0.5)
  })
})
