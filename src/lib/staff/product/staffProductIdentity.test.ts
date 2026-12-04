import { describe, expect, it } from 'vitest'
import { staffProductBrand, staffProductName, staffProductThumbUrl } from './staffProductIdentity'

describe('staffProductIdentity', () => {
  it('prefers primaryImageUrl then nested images[0]', () => {
    expect(
      staffProductThumbUrl({ primaryImageUrl: 'http://cdn/oat.png', imageUrl: 'http://cdn/old.png' }),
    ).toBe('http://cdn/oat.png')
    expect(staffProductThumbUrl({ imageUrl: 'http://cdn/old.png' })).toBe('http://cdn/old.png')
    expect(staffProductThumbUrl({ images: [{ url: 'http://cdn/first.png' }] })).toBe('http://cdn/first.png')
  })

  it('omits placeholder brand and reads name from productName', () => {
    expect(staffProductBrand({ brand: 'Acre' })).toBe('Acre')
    expect(staffProductBrand({ brand: '—' })).toBe('')
    expect(staffProductBrand({})).toBe('')
    expect(staffProductName({ productName: 'Oat granola' })).toBe('Oat granola')
  })
})
