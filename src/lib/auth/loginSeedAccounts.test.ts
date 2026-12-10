import { describe, expect, it } from 'vitest'
import { loginSeedValue, SEED_USER_EMAILS } from '@/lib/auth/loginSeedAccounts'

describe('login seed helper', () => {
  it('lists unique seeder emails and substitutes empty env values', () => {
    expect(SEED_USER_EMAILS).toEqual([
      'employee@localhost.com',
      'manager@localhost.com',
      'customer@localhost.com',
    ])
    expect(new Set(SEED_USER_EMAILS).size).toBe(SEED_USER_EMAILS.length)
    expect(loginSeedValue('DemoPassword1!')).toBe('DemoPassword1!')
    expect(loginSeedValue('')).toBe('not set')
  })
})
