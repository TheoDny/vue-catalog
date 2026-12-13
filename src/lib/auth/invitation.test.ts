import { describe, expect, it } from 'vitest'
import { invitationPreviewCopy } from '@/lib/auth/invitation'

describe('invitation preview', () => {
  it('shows returned email read-only and the target role', () => {
    const preview = invitationPreviewCopy('staff@example.com', 'EMPLOYEE')
    expect(preview.email).toBe('staff@example.com')
    expect(preview.roleLabel).toBe('EMPLOYEE')
  })
})
