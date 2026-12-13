import { ApiError } from '@/api/errors'
import { staffDay, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

/** Invitation links stay valid for this many days after send or resend. */
export const INVITE_TTL_DAYS = 7

/** How many accepted rows appear in the expiry-watch sidebar. */
export const RECENTLY_ACCEPTED_LIMIT = 2

export type InvitationTab = 'pending' | 'expired' | 'accepted' | 'all'

/** Status shown in the manager invitations UI (expired is derived from `expiresAt`). */
export type InvitationDisplayStatus = 'PENDING' | 'EXPIRED' | 'ACCEPTED' | 'SUPERSEDED'

const DAY_MS = 86_400_000

const AVATAR_TONES = [
  { bg: 'bg-[#f4db95]', text: 'text-[#7a5a10]' },
  { bg: 'bg-[#dceaf3]', text: 'text-[#285f7d]' },
  { bg: 'bg-[#e8e0f2]', text: 'text-[#674985]' },
] as const

function invitationInstant(value: unknown): Date | null {
  if (!value) return null
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? null : date
}

/** True when a pending invitation's `expiresAt` is in the past. */
export function invitationIsExpired(item: StaffRow, now = new Date()): boolean {
  const expires = invitationInstant(item.expiresAt)
  if (!expires) return false
  return expires.getTime() <= now.getTime()
}

/** Map API `PENDING`/`ACCEPTED`/`SUPERSEDED` plus expiry into the UI status. */
export function invitationDisplayStatus(item: StaffRow, now = new Date()): InvitationDisplayStatus {
  const status = staffStr(item, 'status').toUpperCase()
  if (status === 'ACCEPTED') return 'ACCEPTED'
  if (status === 'SUPERSEDED') return 'SUPERSEDED'
  if (status === 'PENDING' && invitationIsExpired(item, now)) return 'EXPIRED'
  return 'PENDING'
}

/** Calendar days from `now` to `expiresAt` in UTC (negative once the date has passed). */
export function invitationDaysLeft(item: StaffRow, now = new Date()): number | null {
  const expires = invitationInstant(item.expiresAt)
  if (!expires) return null
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const end = Date.UTC(expires.getUTCFullYear(), expires.getUTCMonth(), expires.getUTCDate())
  return Math.round((end - start) / DAY_MS)
}

/** Highlight pending rows that expire today or tomorrow. */
export function invitationIsUrgent(item: StaffRow, now = new Date()): boolean {
  if (invitationDisplayStatus(item, now) !== 'PENDING') return false
  const days = invitationDaysLeft(item, now)
  return days !== null && days <= 1
}

/** Kicker next to the role pill (`EXPIRES TOMORROW`, `5 DAYS LEFT`). */
export function invitationExpiryKicker(item: StaffRow, now = new Date()): string {
  const days = invitationDaysLeft(item, now)
  if (days === null) return ''
  if (days <= 0) return 'EXPIRES TODAY'
  if (days === 1) return 'EXPIRES TOMORROW'
  return `${days} DAYS LEFT`
}

export function invitationCounts(rows: StaffRow[], now = new Date()) {
  let pending = 0
  let expired = 0
  let accepted = 0
  for (const item of rows) {
    const display = invitationDisplayStatus(item, now)
    if (display === 'PENDING') pending += 1
    else if (display === 'EXPIRED') expired += 1
    else if (display === 'ACCEPTED') accepted += 1
  }
  return { pending, expired, accepted, total: pending + expired + accepted }
}

/** True when the row belongs on a tab. `SUPERSEDED` links stay hidden. */
export function invitationMatchesTab(item: StaffRow, tab: InvitationTab, now = new Date()): boolean {
  const display = invitationDisplayStatus(item, now)
  if (display === 'SUPERSEDED') return false
  if (tab === 'all') return true
  if (tab === 'pending') return display === 'PENDING'
  if (tab === 'expired') return display === 'EXPIRED'
  return display === 'ACCEPTED'
}

export function invitationMatchesEmail(item: StaffRow, q: string): boolean {
  const term = q.trim().toLowerCase()
  if (!term) return true
  return staffStr(item, 'email').toLowerCase().includes(term)
}

/** Tab + email search, keeping API order (newest first). */
export function filterInvitations(
  rows: StaffRow[],
  tab: InvitationTab,
  q: string,
  now = new Date(),
): StaffRow[] {
  return rows.filter((item) => invitationMatchesTab(item, tab, now) && invitationMatchesEmail(item, q))
}

export function invitationExpiredList(rows: StaffRow[], now = new Date()): StaffRow[] {
  return rows.filter((item) => invitationDisplayStatus(item, now) === 'EXPIRED')
}

export function invitationRecentlyAccepted(
  rows: StaffRow[],
  now = new Date(),
  limit = RECENTLY_ACCEPTED_LIMIT,
): StaffRow[] {
  return rows.filter((item) => invitationDisplayStatus(item, now) === 'ACCEPTED').slice(0, limit)
}

export function canResendInvitation(item: StaffRow, now = new Date()): boolean {
  const display = invitationDisplayStatus(item, now)
  return display === 'PENDING' || display === 'EXPIRED'
}

/** Initials from the email local-part (`jamie.chen@…` → `JC`). */
export function invitationEmailInitials(email: string): string {
  const local = email.split('@')[0] ?? ''
  const parts = local.split(/[.\-_]+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase()
  }
  return local.slice(0, 2).toUpperCase() || '?'
}

export function invitationAvatarTone(email: string): { bg: string; text: string } {
  let hash = 0
  for (const ch of email) hash += ch.charCodeAt(0)
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? AVATAR_TONES[0]
}

/**
 * Invite send time. The list DTO has no `createdAt`, so fall back to
 * `expiresAt` minus the 7-day TTL.
 */
export function invitationInvitedAt(item: StaffRow): Date | null {
  const created = invitationInstant(item.createdAt)
  if (created) return created
  const expires = invitationInstant(item.expiresAt)
  if (!expires) return null
  return new Date(expires.getTime() - INVITE_TTL_DAYS * DAY_MS)
}

export function invitationInviterName(
  item: StaffRow,
  me: { id: string; firstName: string; lastName: string } | null,
): string {
  if (!me) return ''
  if (staffStr(item, 'invitedBy') !== me.id) return ''
  return `${me.firstName} ${me.lastName}`.trim()
}

export function invitationInvitedCopy(item: StaffRow, inviterName?: string): string {
  const when = staffDay(invitationInvitedAt(item)?.toISOString())
  const name = inviterName?.trim()
  if (name) return `Invited ${when} by ${name}`
  return `Invited ${when}`
}

export function invitationExpiresCopy(item: StaffRow): string {
  const expires = invitationInstant(item.expiresAt)
  if (!expires) return ''
  const date = expires.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = expires.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })
  return `Expires ${date} at ${time}`
}

export function invitationLastSentCopy(item: StaffRow, now = new Date()): string {
  const sent = invitationInvitedAt(item)
  if (!sent) return ''
  const days = Math.floor((now.getTime() - sent.getTime()) / DAY_MS)
  if (days <= 0) return 'Last sent today'
  if (days === 1) return 'Last sent yesterday'
  return `Last sent ${days} days ago`
}

export function invitationAcceptedCopy(item: StaffRow): string {
  const when = staffDay(item.acceptedAt ?? item.updatedAt ?? invitationInvitedAt(item)?.toISOString())
  return `Accepted ${when}  -  ${staffStr(item, 'role')}`
}

export function invitationExpiredStamp(item: StaffRow): string {
  const day = staffDay(item.expiresAt)
  return `EXPIRED  -  ${day.toUpperCase()}`
}

/** Inline create errors: `EMAIL_TAKEN` and `PENDING_INVITATION` from POST /staff/invitations. */
export function inviteCreateError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'EMAIL_TAKEN') return 'An account already uses this email.'
    if (error.code === 'PENDING_INVITATION') return 'A pending invitation already exists for this email.'
    return error.message
  }
  return 'Unable to send invitation.'
}

export function invitationPolicyNote(actorRole: string): string {
  const who =
    actorRole === 'ADMIN'
      ? 'This Admin view may invite Employee or Manager.'
      : 'This Manager view can invite Employee only. Admin uses the same page and may also invite Manager.'
  return `${who} One pending invitation per email. An email that already belongs to an account is refused. Resend invalidates the previous 7-day link.`
}

export function invitationListCopy(tab: InvitationTab): { title: string; subtitle: string } {
  if (tab === 'expired') {
    return { title: 'Expired invitations', subtitle: 'Act on links that need a fresh 7-day window.' }
  }
  if (tab === 'accepted') {
    return { title: 'Accepted invitations', subtitle: 'These people already joined the team.' }
  }
  if (tab === 'all') {
    return { title: 'All invitations', subtitle: 'Pending, expired, and accepted in one list.' }
  }
  return { title: 'Pending follow-up', subtitle: 'Employee invitations are valid for 7 days.' }
}
