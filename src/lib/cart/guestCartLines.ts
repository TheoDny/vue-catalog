import type { GuestCartLine } from '@/api/types'

/** Drop confirmed product ids; leave unselected guest lines unchanged. */
export function dropSelectedLines(lines: GuestCartLine[], selectedIds: string[]): GuestCartLine[] {
  const drop = new Set(selectedIds)
  return lines.filter((line) => !drop.has(line.productId))
}
