import { describe, expect, it } from 'vitest'
import { isValidEmail } from '@/schemas/email'

describe('isValidEmail', () => {
  it('rejects values that only contain @', () => {
    expect(isValidEmail('ada@example.com')).toBe(true)
    expect(isValidEmail('ada@')).toBe(false)
    expect(isValidEmail('ada')).toBe(false)
  })
})
