import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { sessionExpiryState } from '@/lib/account/session/sessionExpiry'

describe('sessionExpiryState', () => {
  it('maps 401 to session-expired plus login copy', () => {
    const state = sessionExpiryState(new ApiError(401, 'UNAUTHENTICATED', 'gone'))
    expect(state.kind).toBe('session-expired')
    expect(state.title).toBe('Session expired')
  })

  it('maps VERSION_CONFLICT to DATA CHANGED', () => {
    const state = sessionExpiryState(new ApiError(409, 'VERSION_CONFLICT', 'stale'))
    expect(state).toMatchObject({ eyebrow: 'DATA CHANGED' })
  })
})
