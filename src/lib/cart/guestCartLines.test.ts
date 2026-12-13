import { describe, expect, it } from 'vitest'
import { dropSelectedLines } from './guestCartLines'

describe('dropSelectedLines', () => {
  it('removes confirmed ids and keeps the rest', () => {
    expect(
      dropSelectedLines(
        [
          { productId: 'keep', quantity: 1 },
          { productId: 'gone', quantity: 2 },
        ],
        ['gone'],
      ),
    ).toEqual([{ productId: 'keep', quantity: 1 }])
  })
})
