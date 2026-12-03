/** Parse `expiresAt` (ISO instant) to epoch ms. */
export function reservationExpiresAtMs(expiresAt: unknown): number | null {
  if (expiresAt == null || expiresAt === '') return null
  const ms = new Date(String(expiresAt)).getTime()
  return Number.isFinite(ms) ? ms : null
}

/**
 * Absolute reservation end. Prefer `expiresAt`; otherwise `capturedAtMs` plus the
 * snapshot `reservationSecondsLeft` from the last fetch.
 */
export function reservationDeadlineMs(
  expiresAt: unknown,
  secondsLeft: number,
  capturedAtMs: number,
): number | null {
  const fromIso = reservationExpiresAtMs(expiresAt)
  if (fromIso != null) return fromIso
  if (secondsLeft > 0) return capturedAtMs + secondsLeft * 1000
  return null
}

/** Whole seconds left until the deadline (never negative). */
export function remainingReservationSeconds(deadlineMs: number | null, nowMs: number): number {
  if (deadlineMs == null) return 0
  return Math.max(0, Math.floor((deadlineMs - nowMs) / 1000))
}

/** Format remaining reservation seconds as HH:MM:SS. */
export function formatReservation(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = total % 60
  return [hours, minutes, rest].map((part) => String(part).padStart(2, '0')).join(':')
}
