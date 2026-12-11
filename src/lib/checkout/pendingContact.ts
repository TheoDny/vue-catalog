import { staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

function asRow(value: unknown): StaffRow {
  return value && typeof value === 'object' ? (value as StaffRow) : {}
}

function countryLabel(value: string): string {
  return value === 'FR' || !value || value === '—' ? 'France' : value
}

/** Frozen delivery address and order email on shopper order pages. */
export function pendingContact(row: StaffRow): {
  fullName: string
  line1: string
  line2: string
  city: string
  postalCode: string
  country: string
  email: string
} {
  const address = asRow(row.address ?? row.deliveryAddress ?? row.snapshotAddress)
  return {
    fullName: staffStr(address, 'fullName', staffStr(row, 'fullName')),
    line1: staffStr(address, 'line1', staffStr(row, 'line1')),
    line2: staffStr(address, 'line2', staffStr(row, 'line2')),
    city: staffStr(address, 'city', staffStr(row, 'city')),
    postalCode: staffStr(address, 'postalCode', staffStr(row, 'postalCode')),
    country: countryLabel(staffStr(address, 'country', staffStr(row, 'country'))),
    email: staffStr(row, 'shopperEmail', staffStr(row, 'email', staffStr(address, 'email'))),
  }
}

/** Delivery status from nested `delivery` or a flat `deliveryStatus` field. */
export function shopperDeliveryStatus(row: StaffRow): string {
  const nested = staffStr(asRow(row.delivery), 'status', '')
  if (nested && nested !== '—') return nested
  return staffStr(row, 'deliveryStatus')
}
