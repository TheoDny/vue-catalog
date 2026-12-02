/** Catalog cart JSON uses `priceTtc` per line; some payloads also send unit/line totals. */

export function cartLineUnitTtc(line: {
  unitPriceTtc?: number | null
  priceTtc?: number | null
}): number {
  return Number(line.unitPriceTtc ?? line.priceTtc ?? 0)
}

export function cartLineTotalTtc(line: {
  quantity: number
  unitPriceTtc?: number | null
  priceTtc?: number | null
  lineTotalTtc?: number | null
}): number {
  if (line.lineTotalTtc != null) return Number(line.lineTotalTtc)
  return cartLineUnitTtc(line) * line.quantity
}

export function cartGrandTotalTtc(cart: {
  totalTtc?: number | null
  subtotalTtc?: number | null
  lines: Array<{
    quantity: number
    unitPriceTtc?: number | null
    priceTtc?: number | null
    lineTotalTtc?: number | null
  }>
}): number {
  if (cart.totalTtc != null) return Number(cart.totalTtc)
  if (cart.subtotalTtc != null) return Number(cart.subtotalTtc)
  return cart.lines.reduce((sum, line) => sum + cartLineTotalTtc(line), 0)
}
