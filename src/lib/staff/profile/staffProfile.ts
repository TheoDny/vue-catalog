import { z } from 'zod'
import { ApiError } from '@/api/errors'
import type { SessionItem } from '@/api/account'
import type { Me } from '@/api/types'

/** Read-only identity fields for Employee+ profile. Email is never editable. */
export function staffIdentityFields(me: Me): { email: string; role: Me['role'] } {
  return { email: me.email, role: me.role }
}

/** Staff must not call PATCH /me/email after invitation acceptance. */
export function staffCanEditEmail(): boolean {
  return false
}

/** Body for `PATCH /me` — always includes optimistic-lock `version`. */
export function staffNamePatch(me: Me, firstName: string, lastName: string): {
  firstName: string
  lastName: string
  version: number
} {
  return { firstName, lastName, version: me.version }
}

/** True when names should be reloaded from GET /me after a stale write. */
export function shouldReloadMeOnConflict(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'VERSION_CONFLICT'
}

export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

/** Client-side gate before PUT /me/photo. */
export function isAllowedStaffPhoto(file: File): boolean {
  return (PHOTO_MIME_TYPES as readonly string[]).includes(file.type)
}

/** Sidebar/profile initials when photoUrl is null. */
export function staffInitials(firstName: string, lastName: string): string {
  const a = firstName.trim().charAt(0)
  const b = lastName.trim().charAt(0)
  return `${a}${b}`.toUpperCase() || '?'
}

export const PHOTO_CROP_SIZE = 256

/** Staff password change. Mismatch is rejected before PATCH /me/password. */
export const staffPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    password: z.string().min(8, 'Use at least 8 characters'),
    passwordConfirmation: z.string().min(1, 'Confirm the new password'),
  })
  .refine((v) => v.password === v.passwordConfirmation, {
    path: ['passwordConfirmation'],
    message: 'Passwords do not match',
  })

/** PATCH /me/password 204 does not revoke other sessions in the UI. */
export function passwordChangeRevokesOtherSessions(): boolean {
  return false
}

/** Current session ends only via sidebar Log out — no Revoke button. */
export function canRevokeSession(item: { current: boolean }): boolean {
  return !item.current
}

/** Device row title: `Desktop · Chrome 129 · Windows 11`, falling back to the UA label. */
export function staffSessionTitle(item: SessionItem): string {
  const browser = [item.browserName, item.browserVersion].filter(Boolean).join(' ')
  return [item.deviceType, browser, item.operatingSystem].filter(Boolean).join(' · ') || item.userAgentLabel
}

/** Format a session ISO timestamp as `12 Oct 2026, 20:02`. */
export function staffSessionDateTime(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** API `409 CURRENT_SESSION` when revoke targeted the active cookie. */
export function isCurrentSessionError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'CURRENT_SESSION'
}

/** Resize cropper canvas to the 256×256 square the API expects. */
export function cropCanvasToPhotoBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const out = document.createElement('canvas')
  out.width = PHOTO_CROP_SIZE
  out.height = PHOTO_CROP_SIZE
  const ctx = out.getContext('2d')
  if (!ctx) {
    return Promise.reject(new Error('canvas'))
  }
  ctx.drawImage(canvas, 0, 0, PHOTO_CROP_SIZE, PHOTO_CROP_SIZE)
  return new Promise((resolve, reject) => {
    out.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('blob'))), 'image/jpeg', 0.92)
  })
}
