import { describe, expect, it } from 'vitest'
import { accessCopy } from '@/components/states'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'

describe('pending PREORDER', () => {
  it('uses not-found copy for an unknown token', () => {
    expect(accessCopy.notFound.title).toBe('This page cannot be found')
  })

  it('hides pay for Employee+', () => {
    expect(canConfirmPreorder(true, 1)).toBe(false)
  })
})
