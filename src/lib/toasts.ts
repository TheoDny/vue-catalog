import { toast } from 'vue-sonner'
import { ApiError } from '@/api/errors'
import type { CartAdjustment } from '@/api/types'

const adjustmentCopy: Record<CartAdjustment['type'], string> = {
  CAPPED: 'Quantity was capped to available stock.',
  REMOVED_HIDDEN: 'A hidden product was removed from your cart.',
  REMOVED_UNAVAILABLE: 'An unavailable product was removed from your cart.',
}

export type ToastSuccessKind =
  | 'saved'
  | 'published'
  | 'invitation-sent'
  | 'invitation-resent'
  | 'product-created'
  | 'product-updated'
  | 'restock-created'
  | 'restock-saved'
  | 'restock-sent'
  | 'restock-accepted'
  | 'restock-refused'
  | 'restock-deleted'
  | 'order-preparing'
  | 'order-dispatched'
  | 'order-delivered'
  | 'order-cancelled'
  | 'preorder-cancelled'
  | 'top-category-created'
  | 'category-created'
  | 'leaf-created'
  | 'category-updated'
  | 'supplier-created'
  | 'supplier-updated'
  | 'products-linked'
  | 'product-unlinked'
  | 'role-changed'
  | 'vat-created'
  | 'vat-updated'
  | 'profile-updated'
  | 'password-updated'
  | 'email-updated'
  | 'session-revoked'

const successCopy: Record<ToastSuccessKind, string> = {
  saved: 'Saved.',
  published: 'Product published.',
  'invitation-sent': 'Invitation sent.',
  'invitation-resent': 'Invitation link resent.',
  'product-created': 'Product created.',
  'product-updated': 'Product saved.',
  'restock-created': 'Restock draft created.',
  'restock-saved': 'Restock draft saved.',
  'restock-sent': 'Restock sent.',
  'restock-accepted': 'Restock accepted.',
  'restock-refused': 'Restock refused.',
  'restock-deleted': 'Restock draft deleted.',
  'order-preparing': 'Preparation started.',
  'order-dispatched': 'Order dispatched.',
  'order-delivered': 'Order marked delivered.',
  'order-cancelled': 'Order cancelled.',
  'preorder-cancelled': 'PREORDER cancelled.',
  'top-category-created': 'Top category created.',
  'category-created': 'Category created.',
  'leaf-created': 'Leaf category created.',
  'category-updated': 'Category saved.',
  'supplier-created': 'Supplier created.',
  'supplier-updated': 'Supplier saved.',
  'products-linked': 'Products linked.',
  'product-unlinked': 'Product unlinked.',
  'role-changed': 'Role updated.',
  'vat-created': 'VAT rate created.',
  'vat-updated': 'VAT rate saved.',
  'profile-updated': 'Profile updated.',
  'password-updated': 'Password updated.',
  'email-updated': 'Email updated.',
  'session-revoked': 'Session revoked.',
}

const successHint: Partial<Record<ToastSuccessKind, string>> = {
  'invitation-sent': 'The invitee has 7 days to set a password and join.',
  'invitation-resent': 'The previous link is no longer valid.',
  'product-created': 'The product starts hidden with stock 0.',
  'restock-sent': 'The supplier snapshot is frozen. Record the decision when units arrive.',
  'restock-accepted': 'Accepted quantities are now in stock.',
  'restock-refused': 'Stock did not increase. This decision cannot return to Draft.',
  'order-preparing': 'The shopper can follow progress on the order page.',
  'order-dispatched': 'The shopper can follow progress on the order page.',
  'order-delivered': 'The sale order and delivery are both DELIVERED.',
  'order-cancelled': 'Stock has been released. This cannot be undone.',
  'preorder-cancelled': 'The PREORDER is permanently erased.',
  'password-updated': 'Use the new password the next time you sign in.',
  'session-revoked': 'That device must sign in again.',
}

export interface FailureCopy {
  reason: string
  next: string
}

const codeCopy: Record<string, FailureCopy> = {
  VERSION_CONFLICT: {
    reason: 'This record changed since you opened it.',
    next: 'Refresh, then submit again.',
  },
  UNAUTHENTICATED: {
    reason: 'Your session expired or you are not signed in.',
    next: 'Log in again, then retry.',
  },
  FORBIDDEN: {
    reason: 'Your role cannot perform this action.',
    next: 'Ask an Admin if you need this capability.',
  },
  INVALID_CREDENTIALS: {
    reason: 'The current password is incorrect.',
    next: 'Check the password and try again.',
  },
  EMAIL_TAKEN: {
    reason: 'An account already uses this email.',
    next: 'Choose a different email.',
  },
  PENDING_INVITATION: {
    reason: 'A pending invitation already exists for this email.',
    next: 'Resend that invitation or wait until it expires.',
  },
  CURRENT_SESSION: {
    reason: 'This is the session you are using now.',
    next: 'Use Log out in the header to end it.',
  },
  GUEST_PREORDER_EMAIL: {
    reason: 'This email is reserved for a guest preorder.',
    next: 'Choose another email.',
  },
  DEFAULT_ADDRESS: {
    reason: 'The default address cannot be removed this way.',
    next: 'Make another address the default first.',
  },
  LAST_ADDRESS: {
    reason: 'The last address cannot be deleted.',
    next: 'Add another address before removing this one.',
  },
  CANCEL_NOT_ALLOWED: {
    reason: 'This restock cannot be sent in its current state.',
    next: 'Add persisted lines, then send again.',
  },
}

const GENERIC_NEXT = 'Correct any highlighted fields, then try again.'

/** Reason plus recovery line for a mutation failure. */
export function failureCopy(cause: unknown): FailureCopy {
  if (cause instanceof ApiError) {
    const mapped = codeCopy[cause.code]
    if (mapped) return mapped
    if (cause.status === 401) return codeCopy.UNAUTHENTICATED
    if (cause.status === 403) return codeCopy.FORBIDDEN
    if (cause.status === 404) {
      return { reason: 'This record was not found.', next: 'Go back and open it from the list.' }
    }
    if (cause.status === 409) return codeCopy.VERSION_CONFLICT
    if (cause.message) return { reason: cause.message, next: GENERIC_NEXT }
  }
  return {
    reason: 'The request could not be completed.',
    next: 'Wait a moment, then try again. If it keeps failing, refresh the page.',
  }
}

/**
 * Map cart merge/cap adjustments and success events to Sonner toasts.
 */
export function toastAdjustments(adjustments: CartAdjustment[]): void {
  for (const item of adjustments) {
    toast.message(adjustmentCopy[item.type])
  }
}

/** Show a success toast for a known mutation outcome. */
export function toastSuccess(kind: ToastSuccessKind): void {
  const hint = successHint[kind]
  toast.success(successCopy[kind], {
    ...(hint ? { description: hint } : {}),
    duration: 6000,
  })
}

/** Show a failure toast: named action, why it failed, and what to do next. */
export function toastFailure(cause: unknown, fallback: string): void {
  const copy = failureCopy(cause)
  toast.error(fallback, {
    description: `${copy.reason} ${copy.next}`,
    duration: 8000,
  })
}
