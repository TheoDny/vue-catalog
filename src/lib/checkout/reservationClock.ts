/** Format remaining reservation seconds as HH:MM:SS. */
export function formatReservation(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = total % 60
  return [hours, minutes, rest].map((part) => String(part).padStart(2, '0')).join(':')
}
