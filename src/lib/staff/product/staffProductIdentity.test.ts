import { describe, expect, it } from 'vitest'
import {
  staffProductBrand,
  staffProductName,
  staffProductPickerOption,
  staffProductsExcluding,
  staffProductThumbUrl,
} from './staffProductIdentity'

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

  it('maps picker options with name, brand, and thumbnail', () => {
    expect(
      staffProductPickerOption({
        id: 'p1',
        name: 'Oat granola',
        brand: 'Acre',
        primaryImageUrl: 'http://cdn/oat.png',
      }),
    ).toEqual({
      value: 'p1',
      label: 'Oat granola',
      brand: 'Acre',
      imageUrl: 'http://cdn/oat.png',
    })
  })

  it('drops already-taken ids from a picker catalog', () => {
    expect(
      staffProductsExcluding(
        [
          { id: 'p1', name: 'Oat' },
          { id: 'p2', name: 'Pasta' },
        ],
        ['p1'],
      ).map((row) => row.id),
    ).toEqual(['p2'])
  })
})
