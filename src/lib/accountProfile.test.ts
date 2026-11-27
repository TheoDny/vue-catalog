import { describe, expect, it } from 'vitest'
import { z } from 'zod'

describe('account information', () => {
  it('requires matching password confirmation', () => {
    const schema = z
      .object({ password: z.string(), passwordConfirmation: z.string() })
      .refine((v) => v.password === v.passwordConfirmation)
    expect(schema.safeParse({ password: 'a', passwordConfirmation: 'b' }).success).toBe(false)
  })
})
