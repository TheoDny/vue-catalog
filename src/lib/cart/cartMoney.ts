/** Catalog cart JSON uses `priceTtc` per line; some payloads also send unit/line totals. */

/** Internal simulated delivery is always €0 (not from the guest/customer form). */
export const SIMULATED_DELIVERY_FEE = 0

export type MoneyLine = {
  quantity: number
  unitPriceTtc?: number | null
  unitTtc?: number | null
  priceTtc?: number | null
  lineTotalTtc?: number | null
  lineHt?: number | null
  lineVat?: number | null
  vatPercentage?: number | null
}

/** HALF_UP to 2 decimals, matching Spring `MoneyMath.money`. */
export function money(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/** Unit HT from TTC and VAT %, matching `MoneyMath.lineHtFromTtc`. */
export function lineHtFromTtc(unitTtc: number, vatPercentage: number): number {
  const divisor = 1 + vatPercentage / 100
  if (divisor <= 0) return money(unitTtc)
  return money(unitTtc / divisor)
}

/** VAT amount from HT, matching `MoneyMath.lineVat`. */
export function lineVatFromHt(lineHt: number, vatPercentage: number): number {
  return money((lineHt * vatPercentage) / 100)
}

export function cartLineUnitTtc(line: {
  unitPriceTtc?: number | null
  unitTtc?: number | null
  priceTtc?: number | null
}): number {
  return Number(line.unitPriceTtc ?? line.unitTtc ?? line.priceTtc ?? 0)
}

export function cartLineTotalTtc(line: {
  quantity: number
  unitPriceTtc?: number | null
  unitTtc?: number | null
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

/** Line HT: stored `lineHt`, else TTC split by `vatPercentage` × quantity. */
export function cartLineHt(line: MoneyLine): number {
  if (line.lineHt != null) return Number(line.lineHt)
  const vat = line.vatPercentage
  if (vat == null) return 0
  return money(lineHtFromTtc(cartLineUnitTtc(line), vat) * line.quantity)
}

/** Line VAT: stored `lineVat`, else HT × rate. */
export function cartLineVat(line: MoneyLine): number {
  if (line.lineVat != null) return Number(line.lineVat)
  const vat = line.vatPercentage
  if (vat == null) return 0
  return money(lineVatFromHt(lineHtFromTtc(cartLineUnitTtc(line), vat), vat) * line.quantity)
}

export function cartItemsHt(lines: MoneyLine[], totalHt?: number | null): number {
  if (totalHt != null) return Number(totalHt)
  return money(lines.reduce((sum, line) => sum + cartLineHt(line), 0))
}

export function cartItemsVat(lines: MoneyLine[], totalVat?: number | null): number {
  if (totalVat != null) return Number(totalVat)
  return money(lines.reduce((sum, line) => sum + cartLineVat(line), 0))
}
