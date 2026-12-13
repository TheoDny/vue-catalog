/** Clamp a SENT restock accepted quantity to 0…ordered. */
export function clampAccepted(ordered: number, accepted: number): number {
  const max = Math.max(0, Math.floor(ordered))
  const value = Math.floor(accepted)
  if (Number.isNaN(value) || value < 0) return 0
  return Math.min(value, max)
}
