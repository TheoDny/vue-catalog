export interface StaffLogFilters {
  kind?: string
  action?: string
  resourceType?: string
  from?: string
  to?: string
  q?: string
  page?: number
}

/** Query string for `GET /staff/logs` (page size is server-side 50). */
export function staffLogsQuery(filters: StaffLogFilters): string {
  const params = new URLSearchParams()
  if (filters.kind) params.set('kind', filters.kind)
  if (filters.action) params.set('action', filters.action)
  if (filters.resourceType) params.set('resourceType', filters.resourceType)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.q?.trim()) params.set('q', filters.q.trim())
  params.set('page', String(filters.page ?? 1))
  return `?${params.toString()}`
}

export const LOG_KIND_OPTIONS = ['AUDIT', 'ERROR'] as const

export const LOG_RESOURCE_OPTIONS = [
  'ACCOUNT',
  'ADDRESS',
  'CATEGORY',
  'HOMEPAGE',
  'INVITATION',
  'ORDER',
  'PRODUCT',
  'RESTOCK',
  'SESSION',
  'SUPPLIER',
  'VAT_RATE',
] as const

export const LOG_ACTION_OPTIONS = [
  'REGISTER',
  'LOGIN',
  'LOGIN_FAILED',
  'LOGOUT',
  'PASSWORD_RESET_CONFIRMED',
  'INVITATION_ACCEPTED',
  'PROFILE_UPDATED',
  'EMAIL_CHANGED',
  'PASSWORD_CHANGED',
  'PHOTO_UPDATED',
  'PHOTO_DELETED',
  'SESSION_REVOKED',
  'ADDRESS_CREATED',
  'ADDRESS_UPDATED',
  'ADDRESS_DELETED',
  'ADDRESS_SET_DEFAULT',
  'PREORDER_CREATED',
  'ORDER_PAID',
  'ORDER_CANCELLED',
  'PREORDER_EXPIRED',
  'PRODUCT_CREATED',
  'PRODUCT_UPDATED',
  'PRODUCT_PUBLISHED',
  'PRODUCT_UNPUBLISHED',
  'PRODUCT_IMAGE_ADDED',
  'PRODUCT_IMAGES_REORDERED',
  'PRODUCT_IMAGE_DELETED',
  'PRODUCT_SUPPLIER_LINKED',
  'PRODUCT_SUPPLIER_UNLINKED',
  'CATEGORY_CREATED',
  'CATEGORY_UPDATED',
  'CATEGORY_DELETED',
  'SUPPLIER_CREATED',
  'SUPPLIER_UPDATED',
  'HOMEPAGE_UPDATED',
  'HOMEPAGE_CAROUSEL_ADDED',
  'HOMEPAGE_CAROUSEL_UPDATED',
  'HOMEPAGE_CAROUSEL_DELETED',
  'HOMEPAGE_CAROUSEL_REORDERED',
  'HOMEPAGE_SELECTIONS_UPDATED',
  'VAT_CREATED',
  'VAT_UPDATED',
  'VAT_ACTIVATED',
  'VAT_DEACTIVATED',
  'VAT_DELETED',
  'INVITATION_CREATED',
  'INVITATION_RESENT',
  'ACCOUNT_ROLE_CHANGED',
  'RESTOCK_CREATED',
  'RESTOCK_UPDATED',
  'RESTOCK_DELETED',
  'RESTOCK_SENT',
  'RESTOCK_DECISION',
  'ORDER_PREPARATION_STARTED',
  'ORDER_DISPATCHED',
  'ORDER_MARKED_DELIVERED',
  'HTTP_UNHANDLED',
  'JOB_FAILURE',
] as const
