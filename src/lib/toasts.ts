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
  toast.success(successCopy[kind])
}

/** Show a failure toast, preferring the API message when present. */
export function toastFailure(cause: unknown, fallback: string): void {
  toast.error(cause instanceof ApiError && cause.message ? cause.message : fallback)
}
