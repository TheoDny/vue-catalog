import type { GuestCartLine } from '@/api/types'
import { isValidEmail } from '@/schemas/email'

export interface CheckoutAddressInput {
  fullName: string
  line1: string
  line2?: string
  city: string
  postalCode: string
  country: string
}

export interface CheckoutRequest {
  lines: GuestCartLine[]
  addressId?: string
  address?: CheckoutAddressInput
  email?: string
}

/** Build the Spring `CheckoutRequest` body (lines, not guestCart). */
export function checkoutRequest(input: CheckoutRequest): CheckoutRequest {
  const body: CheckoutRequest = { lines: input.lines }
  if (input.addressId) body.addressId = input.addressId
  if (input.address) body.address = { ...input.address, country: 'FR' }
  if (input.email) body.email = input.email.trim()
  return body
}

/** Guest checkout needs email + a full France address. */
export function guestCheckoutReady(email: string, address: CheckoutAddressInput): boolean {
  return (
    isValidEmail(email) &&
    address.fullName.trim().length > 0 &&
    address.line1.trim().length > 0 &&
    address.city.trim().length > 0 &&
    /^\d{5}$/.test(address.postalCode)
  )
}

/** Customer checkout needs a saved address id. */
export function customerCheckoutReady(addressId: string | undefined, lineCount: number): boolean {
  return Boolean(addressId) && lineCount > 0
}
