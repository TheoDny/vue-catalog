import { describe, expect, it } from 'vitest'
import {
  formatReservation,
  remainingReservationSeconds,
  reservationDeadlineMs,
} from './reservationClock'

describe('formatReservation', () => {
  it('formats seconds as HH:MM:SS', () => {
    expect(formatReservation(83922)).toBe('23:18:42')
    expect(formatReservation(0)).toBe('00:00:00')
  })

  it('counts down from expiresAt without waiting for a refetch', () => {
    const deadline = Date.parse('2026-12-03T12:00:00.000Z')
    expect(reservationDeadlineMs('2026-12-03T12:00:00.000Z', 99, 0)).toBe(deadline)
    expect(remainingReservationSeconds(deadline, deadline - 65_000)).toBe(65)
    expect(remainingReservationSeconds(deadline, deadline + 1_000)).toBe(0)
  })

  it('falls back to snapshot seconds when expiresAt is missing', () => {
    const captured = 1_000_000
    expect(reservationDeadlineMs(null, 30, captured)).toBe(captured + 30_000)
  })
})
