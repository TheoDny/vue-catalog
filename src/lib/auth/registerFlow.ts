import type { RegisterResponse } from '@/api/auth'

/** After register: pending transferred PREORDER, else same landing as login. */
export function postRegisterPath(
  response: RegisterResponse,
  customerLanding: string,
): string {
  if (response.transferredPreorderId) {
    return `/account/orders/${response.transferredPreorderId}`
  }
  return customerLanding
}
