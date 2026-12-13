import { staffDateTime } from '@/lib/staff/restock/restockDisplay'
import { staffList, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand, staffProductName, staffProductThumbUrl } from '@/lib/staff/product/staffProductIdentity'

export interface StaffOrderAction {
  title: string
  current: string
  next: string
  path: string
  cta: string
  hint: string
  footer: string
  nextHint: string
  trackingHint: string
}

export interface StaffOrderLineView {
  name: string
  brand: string
  imageUrl?: string
  skuHint: string
  qtyUnitHt: string
  vat: string
  lineHt: string
  lineTtc: string
}

export interface StaffOrderTimelineItem {
  title: string
  detail: string
  pending: boolean
}

const FULFILMENT: Record<string, Omit<StaffOrderAction, 'path'>> = {
  START_PREPARATION: {
    title: 'Start preparation',
    current: 'PLACED',
    next: 'PREPARING',
    cta: 'Start preparation',
    hint: 'Sets PREPARING. The shopper follows progress on the order page.',
    footer: 'Sets PREPARING and keeps the emailed order-access link',
    nextHint: 'Next: sale order PREPARING · delivery PREPARING',
    trackingHint: 'No tracking code',
  },
  DISPATCH: {
    title: 'Dispatch order',
    current: 'PREPARING',
    next: 'SHIPPED',
    cta: 'Dispatch',
    hint: 'Sets SHIPPED and IN_TRANSIT together. The shopper follows progress on the order page.',
    footer: 'Sets SHIPPED and resends the emailed order-access link',
    nextHint: 'Next: sale order SHIPPED · delivery IN_TRANSIT',
    trackingHint: 'No tracking code',
  },
  MARK_DELIVERED: {
    title: 'Mark delivered',
    current: 'SHIPPED',
    next: 'DELIVERED',
    cta: 'Mark delivered',
    hint: 'Sets DELIVERED on the sale order and delivery together.',
    footer: 'Sets DELIVERED on the sale order and delivery',
    nextHint: 'Next: sale order DELIVERED · delivery DELIVERED',
    trackingHint: 'No tracking code',
  },
}

const TIMELINE_TITLES: Record<string, string> = {
  PREORDER: 'PREORDER created',
  PLACED: 'Order placed',
  PREPARING: 'Preparation started',
  SHIPPED: 'Dispatched',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

/** Staff action codes from the detail DTO (`actions[]`). */
export function staffOrderActions(row: StaffRow): string[] {
  const raw = row.actions
  return Array.isArray(raw) ? raw.map((item) => String(item).toUpperCase().replace(/\s+/g, '_')) : []
}

/** True when `actions[]` lists the code, or when the list is empty and `fallback` is true. */
export function staffOrderHasAction(row: StaffRow, code: string, fallback = false): boolean {
  const actions = staffOrderActions(row)
  if (!actions.length) return fallback
  return actions.includes(code.toUpperCase())
}

/** Money as `EUR 12.50` (staff-order-detail-desktop.html). */
export function formatStaffEur(value: number): string {
  return `EUR ${value.toFixed(2)}`
}

function nested(row: StaffRow, key: string): StaffRow | undefined {
  const value = row[key]
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as StaffRow) : undefined
}

/** Checkout address snapshot as a single line. */
export function staffOrderAddress(row: StaffRow): string {
  const address = nested(row, 'address')
  if (address) {
    const cityLine = [staffStr(address, 'postalCode', ''), staffStr(address, 'city', '')]
      .filter((part) => part && part !== '—')
      .join(' ')
    const parts = [
      staffStr(address, 'line1', ''),
      staffStr(address, 'line2', ''),
      cityLine,
      staffStr(address, 'country', ''),
    ].filter((part) => part && part !== '—')
    if (parts.length) return parts.join(', ')
  }
  return staffStr(row, 'deliveryAddress', staffStr(row, 'address'))
}

/** Shopper display name from the frozen address. */
export function staffOrderShopperName(row: StaffRow): string {
  const address = nested(row, 'address')
  const fromAddress = address ? staffStr(address, 'fullName', '') : ''
  if (fromAddress && fromAddress !== '—') return fromAddress
  return staffStr(row, 'customerName', staffStr(row, 'fullName'))
}

/** Shopper email from the staff/shopper DTO. */
export function staffOrderEmail(row: StaffRow): string {
  return staffStr(row, 'shopperEmail', staffStr(row, 'email', staffStr(row, 'customerEmail')))
}

/** Contact line `Name / email`. */
export function staffOrderContact(row: StaffRow): string {
  const name = staffOrderShopperName(row)
  const email = staffOrderEmail(row)
  if (name !== '—' && email !== '—') return `${name} / ${email}`
  return name !== '—' ? name : email
}

/** Payment label for the Order record card. */
export function staffOrderPaymentLabel(status: string): string {
  const value = status.toUpperCase()
  if (value === 'PREORDER') return 'Awaiting'
  if (value === 'CANCELLED') return 'Cancelled'
  return 'Completed'
}

/** Delivery service plus frozen fee. */
export function staffOrderDeliverySummary(row: StaffRow): string {
  const label = staffStr(row, 'deliveryServiceLabel', 'Internal simulated delivery')
  return `${label} / ${formatStaffEur(staffNum(row, 'deliveryFee'))}`
}

function unitHt(line: StaffRow): number {
  const stored = staffNum(line, 'unitHt')
  if (stored) return stored
  const qty = staffNum(line, 'quantity') || 1
  const lineHt = staffNum(line, 'lineHt')
  if (lineHt) return lineHt / qty
  const vat = staffNum(line, 'vatPercentage')
  const unitTtc = staffNum(line, 'unitTtc') || staffNum(line, 'unitPriceTtc')
  if (unitTtc && vat >= 0) return unitTtc / (1 + vat / 100)
  return 0
}

function hasNumeric(row: StaffRow, key: string): boolean {
  const value = row[key]
  return value != null && value !== '' && Number.isFinite(Number(value))
}

function lineVat(line: StaffRow): number {
  if (hasNumeric(line, 'lineVat')) return staffNum(line, 'lineVat')
  const ttc = hasNumeric(line, 'lineTtc') ? staffNum(line, 'lineTtc') : staffNum(line, 'lineTotalTtc')
  return ttc - staffNum(line, 'lineHt')
}

/** Frozen line rows for the checkout snapshot table. */
export function staffOrderLineViews(row: StaffRow): StaffOrderLineView[] {
  const lines = staffList(row, 'lines').length ? staffList(row, 'lines') : staffList(row, 'items')
  return lines.map((line) => {
    const qty = staffNum(line, 'quantity') || 1
    const vatPct = staffNum(line, 'vatPercentage')
    const sku = staffStr(line, 'sku', '')
    return {
      name: staffProductName(line),
      brand: staffProductBrand(line),
      imageUrl: staffProductThumbUrl(line),
      skuHint: sku && sku !== '—' ? `SKU ${sku} / identity and name frozen` : 'Identity and name frozen',
      qtyUnitHt: `${qty} x ${formatStaffEur(unitHt(line))}`,
      vat: `${vatPct}% / ${formatStaffEur(lineVat(line))}`,
      lineHt: formatStaffEur(staffNum(line, 'lineHt')),
      lineTtc: formatStaffEur(staffNum(line, 'lineTtc') || staffNum(line, 'lineTotalTtc')),
    }
  })
}

/** VAT totals line: single rate label, or `VAT` when mixed. */
export function staffOrderVatLabel(row: StaffRow): string {
  const lines = staffList(row, 'lines').length ? staffList(row, 'lines') : staffList(row, 'items')
  const rates = [...new Set(lines.map((line) => staffNum(line, 'vatPercentage')))]
  if (rates.length === 1) return `VAT ${rates[0]}%`
  return 'VAT'
}

function eventActor(event: StaffRow, row: StaffRow, status: string): string {
  const named = staffStr(event, 'actorName', staffStr(event, 'actor', ''))
  if (named && named !== '—') return named
  if (status === 'PREORDER' || status === 'PLACED') return staffOrderShopperName(row)
  return 'Staff'
}

function pendingStep(status: string): StaffOrderTimelineItem | null {
  if (status === 'PREORDER') {
    return { title: 'Awaiting payment', detail: 'Shopper must pay before fulfilment starts.', pending: true }
  }
  if (status === 'PLACED') {
    return { title: 'Awaiting preparation', detail: 'Start preparation to set PREPARING.', pending: true }
  }
  if (status === 'PREPARING') {
    return {
      title: 'Awaiting dispatch',
      detail: 'Confirm dispatch to set SHIPPED. Cancellation is unavailable after PREPARING started.',
      pending: true,
    }
  }
  if (status === 'SHIPPED') {
    return { title: 'Awaiting delivery', detail: 'Mark delivered to set DELIVERED on the sale order and delivery.', pending: true }
  }
  return null
}

/** Order timeline from `orderTimeline`, plus the next pending step. */
export function staffOrderTimeline(row: StaffRow, status: string): StaffOrderTimelineItem[] {
  const events = staffList(row, 'orderTimeline')
  const items = events.map((event) => {
    const code = staffStr(event, 'status').toUpperCase()
    return {
      title: TIMELINE_TITLES[code] ?? code,
      detail: `${eventActor(event, row, code)} / ${staffDateTime(event.at)}`,
      pending: false,
    }
  })
  const pending = pendingStep(status)
  if (pending) items.push(pending)
  return items
}

export interface StaffOrderLifecycle {
  current: string
  next?: string
  pending?: string
}

/** Lifecycle strip under the timeline. */
export function staffOrderLifecycle(status: string): StaffOrderLifecycle {
  if (status === 'PREORDER') return { current: 'PREORDER now', next: 'PLACED next', pending: 'PREPARING (pending)' }
  if (status === 'PLACED') return { current: 'PLACED now', next: 'PREPARING next', pending: 'SHIPPED (pending)' }
  if (status === 'PREPARING') return { current: 'PREPARING now', next: 'SHIPPED next', pending: 'DELIVERED (pending)' }
  if (status === 'SHIPPED') return { current: 'SHIPPED now', next: 'DELIVERED next' }
  if (status === 'DELIVERED') return { current: 'DELIVERED now' }
  if (status === 'CANCELLED') return { current: 'CANCELLED now' }
  return { current: `${status} now` }
}

/** Fulfilment CTA from `actions[]`, falling back to sale-order status. */
export function staffOrderFulfilment(row: StaffRow, orderId: string, status: string): StaffOrderAction | null {
  const pathByCode: Record<string, string> = {
    START_PREPARATION: `/staff/orders/${orderId}/start-preparation`,
    DISPATCH: `/staff/orders/${orderId}/dispatch`,
    MARK_DELIVERED: `/staff/orders/${orderId}/mark-delivered`,
  }
  for (const code of ['START_PREPARATION', 'DISPATCH', 'MARK_DELIVERED'] as const) {
    const fallback =
      (code === 'START_PREPARATION' && status === 'PLACED') ||
      (code === 'DISPATCH' && status === 'PREPARING') ||
      (code === 'MARK_DELIVERED' && status === 'SHIPPED')
    if (!staffOrderHasAction(row, code, fallback)) continue
    const spec = FULFILMENT[code]
    return { ...spec, path: pathByCode[code] }
  }
  return null
}

/** Placed/created timestamp used on the header and totals card. */
export function staffOrderPlacedStamp(row: StaffRow, status: string): string {
  const placed = staffList(row, 'orderTimeline').find((event) => staffStr(event, 'status').toUpperCase() === 'PLACED')
  const stamp = staffDateTime(placed?.at ?? row.createdAt)
  return status === 'PREORDER' ? `Created ${stamp}` : `Placed ${stamp}`
}

/** Header subtitle: placed/created stamp plus frozen-record copy. */
export function staffOrderPlacedCopy(row: StaffRow, status: string): string {
  return `${staffOrderPlacedStamp(row, status)} / Frozen commercial record`
}

/** True once PREPARING (or later) has started — cancel is closed. */
export function staffOrderCancelClosed(status: string): boolean {
  return status === 'PREPARING' || status === 'SHIPPED' || status === 'DELIVERED'
}
