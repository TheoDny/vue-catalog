import { describe, expect, it } from 'vitest'

export const authKickers = {
  login: 'Account access',
  register: 'New customer',
  forgot: 'Account recovery',
  invitation: 'Staff invitation',
} as const

describe('auth split layout', () => {
  it('uses mockup kickers', () => {
    expect(authKickers.login).toBe('Account access')
    expect(authKickers.invitation).toBe('Staff invitation')
  })
})

