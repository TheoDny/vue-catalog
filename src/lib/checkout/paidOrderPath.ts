/**
 * Route to open after a successful pay. Customers stay in account detail;
 * guests use the one-time `accessToken` from POST unpaid pay.
 */
export function paidOrderPath(
  paid: Record<string, unknown>,
  accountOrderId?: string,
): string | null {
  if (accountOrderId) return `/account/orders/${accountOrderId}`
  const access = typeof paid.accessToken === 'string' ? paid.accessToken : ''
  return access ? `/orders/${access}` : null
}
