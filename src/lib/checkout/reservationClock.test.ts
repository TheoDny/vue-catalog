import { describe, expect, it } from 'vitest'
import { formatReservation } from './reservationClock'

describe('formatReservation', () => {
  it('formats seconds as HH:MM:SS', () => {
    expect(formatReservation(83922)).toBe('23:18:42')
    expect(formatReservation(0)).toBe('00:00:00')
  })
})
