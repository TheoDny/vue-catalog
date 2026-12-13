import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { requiredStaffRole } from '@/router/guards'
import {
  canRevokeSession,
  isAllowedStaffPhoto,
  isCurrentSessionError,
  passwordChangeRevokesOtherSessions,
  shouldReloadMeOnConflict,
  staffCanEditEmail,
  staffIdentityFields,
  staffInitials,
  staffNamePatch,
  staffPasswordSchema,
  staffSessionDateTime,
  staffSessionTitle,
} from '@/lib/staff/profile/staffProfile'
import type { SessionItem } from '@/api/account'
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

  it('rejects non JPEG/PNG/WebP before PUT', () => {
    expect(isAllowedStaffPhoto(new File(['x'], 'a.gif', { type: 'image/gif' }))).toBe(false)
    expect(isAllowedStaffPhoto(new File(['x'], 'a.png', { type: 'image/png' }))).toBe(true)
  })

  it('uses initials when photoUrl is null', () => {
    expect(staffInitials(me.firstName, me.lastName)).toBe('AE')
  })

  it('crops to a 256 square', async () => {
    const { PHOTO_CROP_SIZE } = await import('@/lib/staff/profile/staffProfile')
    expect(PHOTO_CROP_SIZE).toBe(256)
  })

  it('rejects password confirmation mismatch before PATCH', () => {
    expect(
      staffPasswordSchema.safeParse({
        currentPassword: 'old',
        password: 'newpassword',
        passwordConfirmation: 'other',
      }).success,
    ).toBe(false)
    expect(
      staffPasswordSchema.safeParse({
        currentPassword: 'old',
        password: 'newpassword',
        passwordConfirmation: 'newpassword',
      }).success,
    ).toBe(true)
  })

  it('does not revoke other sessions after password 204', () => {
    expect(passwordChangeRevokesOtherSessions()).toBe(false)
  })

  it('hides Revoke on the current session and handles CURRENT_SESSION', () => {
    expect(canRevokeSession({ current: true })).toBe(false)
    expect(canRevokeSession({ current: false })).toBe(true)
    expect(isCurrentSessionError(new ApiError(409, 'CURRENT_SESSION', 'no'))).toBe(true)
  })

  it('joins device, browser version, and OS for the session title', () => {
    const item: SessionItem = {
      id: 's1',
      current: true,
      deviceType: 'Desktop',
      browserName: 'Chrome',
      browserVersion: '129',
      operatingSystem: 'Windows 11',
      userAgentLabel: 'Chrome 129 on Windows 11',
      lastSeenAt: 'now',
    }
    expect(staffSessionTitle(item)).toBe('Desktop · Chrome 129 · Windows 11')
    expect(staffSessionTitle({ ...item, deviceType: undefined, browserName: undefined, browserVersion: undefined, operatingSystem: undefined })).toBe(
      'Chrome 129 on Windows 11',
    )
  })

  it('formats session timestamps for the profile table', () => {
    expect(staffSessionDateTime('2026-10-12T20:02:00.000Z')).toMatch(/12 Oct 2026/)
    expect(staffSessionDateTime(undefined)).toBe('—')
  })
})
