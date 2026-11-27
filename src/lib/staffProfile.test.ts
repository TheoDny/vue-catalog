import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { requiredStaffRole } from '@/router/guards'
import {
  shouldReloadMeOnConflict,
  staffCanEditEmail,
  staffIdentityFields,
  staffNamePatch,
} from '@/lib/staffProfile'
import type { Me } from '@/api/types'

const me: Me = {
  id: '1',
  email: 'alex.employee@mycatalog.local',
  firstName: 'Alex',
  lastName: 'Employee',
  role: 'EMPLOYEE',
  photoUrl: null,
  createdAt: '2026-01-01T00:00:00Z',
  version: 1,
}

describe('staff profile identity', () => {
  it('is available to Employee+', () => {
    expect(requiredStaffRole('/staff/profile')).toBe('EMPLOYEE')
  })

  it('exposes email and role as read-only', () => {
    expect(staffIdentityFields(me)).toEqual({
      email: 'alex.employee@mycatalog.local',
      role: 'EMPLOYEE',
    })
    expect(staffCanEditEmail()).toBe(false)
  })

  it('includes version on PATCH /me', () => {
    expect(staffNamePatch(me, 'Alex', 'Employee')).toEqual({
      firstName: 'Alex',
      lastName: 'Employee',
      version: 1,
    })
  })

  it('reloads me on VERSION_CONFLICT', () => {
    expect(shouldReloadMeOnConflict(new ApiError(409, 'VERSION_CONFLICT', 'stale'))).toBe(true)
    expect(shouldReloadMeOnConflict(new Error('no'))).toBe(false)
  })
})
