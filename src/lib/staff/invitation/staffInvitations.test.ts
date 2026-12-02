import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { emptyCopy } from '@/components/states'
import { requiredStaffRole } from '@/router/guards'
import {
  canResendInvitation,
  filterInvitations,
  invitationAcceptedCopy,
  invitationCounts,
  invitationDisplayStatus,
  invitationEmailInitials,
  invitationExpiryKicker,
  invitationIsUrgent,
  invitationLastSentCopy,
  invitationPolicyNote,
  invitationRecentlyAccepted,
  inviteCreateError,
} from '@/lib/staff/invitation/staffInvitations'

const now = new Date('2026-10-12T12:00:00Z')

const rows = [
  { id: '1', email: 'jamie.chen@example.com', role: 'EMPLOYEE', status: 'PENDING', expiresAt: '2026-10-13T16:00:00Z' },
  { id: '2', email: 'morgan.smith@example.com', role: 'EMPLOYEE', status: 'PENDING', expiresAt: '2026-10-17T12:00:00Z' },
  { id: '3', email: 'riley.brooks@example.com', role: 'EMPLOYEE', status: 'PENDING', expiresAt: '2026-10-11T12:00:00Z' },
  { id: '4', email: 'taylor.nguyen@example.com', role: 'EMPLOYEE', status: 'ACCEPTED', expiresAt: '2026-10-18T12:00:00Z' },
  { id: '5', email: 'old@example.com', role: 'EMPLOYEE', status: 'SUPERSEDED', expiresAt: '2026-10-10T12:00:00Z' },
]

describe('invitations', () => {
  it('requires Manager+', () => {
    expect(requiredStaffRole('/staff/invitations')).toBe('MANAGER')
  })

  it('uses invitations empty copy', () => {
    expect(emptyCopy.invitations.title).toBe('No invitations yet')
    expect(emptyCopy.invitationsFilter.title).toBe('No invitations match')
  })
})

describe('invitation display', () => {
  it('treats past-due PENDING as EXPIRED and hides SUPERSEDED from tabs', () => {
    expect(invitationDisplayStatus(rows[0]!, now)).toBe('PENDING')
    expect(invitationDisplayStatus(rows[2]!, now)).toBe('EXPIRED')
    expect(invitationDisplayStatus(rows[3]!, now)).toBe('ACCEPTED')
    expect(invitationDisplayStatus(rows[4]!, now)).toBe('SUPERSEDED')
    expect(invitationCounts(rows, now)).toEqual({ pending: 2, expired: 1, accepted: 1, total: 4 })
    expect(filterInvitations(rows, 'all', '', now).map((row) => row.id)).toEqual(['1', '2', '3', '4'])
    expect(filterInvitations(rows, 'pending', 'morgan', now).map((row) => row.id)).toEqual(['2'])
    expect(invitationRecentlyAccepted(rows, now).map((row) => row.id)).toEqual(['4'])
  })

  it('flags tomorrow as urgent and formats kickers', () => {
    expect(invitationIsUrgent(rows[0]!, now)).toBe(true)
    expect(invitationIsUrgent(rows[1]!, now)).toBe(false)
    expect(invitationExpiryKicker(rows[0]!, now)).toBe('EXPIRES TOMORROW')
    expect(invitationExpiryKicker(rows[1]!, now)).toBe('5 DAYS LEFT')
    expect(canResendInvitation(rows[2]!, now)).toBe(true)
    expect(canResendInvitation(rows[3]!, now)).toBe(false)
  })

  it('derives initials and last-sent copy from the email and 7-day window', () => {
    expect(invitationEmailInitials('jamie.chen@example.com')).toBe('JC')
    expect(invitationLastSentCopy(rows[1]!, now)).toBe('Last sent 2 days ago')
    expect(invitationAcceptedCopy(rows[3]!)).toContain('EMPLOYEE')
  })

  it('maps EMAIL_TAKEN and PENDING_INVITATION inline', () => {
    expect(inviteCreateError(new ApiError(409, 'EMAIL_TAKEN', 'taken'))).toBe(
      'An account already uses this email.',
    )
    expect(inviteCreateError(new ApiError(409, 'PENDING_INVITATION', 'pending'))).toBe(
      'A pending invitation already exists for this email.',
    )
    expect(invitationPolicyNote('MANAGER')).toContain('invite Employee only')
    expect(invitationPolicyNote('ADMIN')).toContain('Employee or Manager')
  })
})
