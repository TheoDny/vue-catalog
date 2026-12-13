import { describe, expect, it } from 'vitest'
import { emptyCopy } from '@/components/states'

describe('homepage selections', () => {
  it('keeps Our selections heading when empty', () => {
    expect(emptyCopy.selections.title).toBe('Our selections')
  })
})
