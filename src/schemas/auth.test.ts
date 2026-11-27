import { describe, expect, it } from 'vitest'
import { loginPayload, loginSchema, registerSchema } from '@/schemas/auth'

describe('loginSchema', () => {
  it('rejects empty email or password', () => {
    expect(loginSchema.safeParse({ email: '', password: '' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: 'ada@example.com', password: 'secret' }).success).toBe(true)
  })
})

describe('loginPayload', () => {
  it('attaches persisted Guest cart as guestCart', () => {
    expect(
      loginPayload('a@b.c', 'x', [{ productId: '1', quantity: 2 }]).guestCart,
    ).toEqual([{ productId: '1', quantity: 2 }])
  })
})

describe('registerSchema', () => {
  it('catches password confirmation mismatch before POST', () => {
    const result = registerSchema.safeParse({
      email: 'a@b.c',
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'secret123',
      passwordConfirmation: 'other',
    })
    expect(result.success).toBe(false)
  })
})
