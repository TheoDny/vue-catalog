export type AccountRole = 'CUSTOMER' | 'EMPLOYEE' | 'MANAGER' | 'ADMIN'

export interface Me {
  id: string
  email: string
  firstName: string
  lastName: string
  role: AccountRole
  photoUrl: string | null
  createdAt: string
  version: number
}

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

export interface Page<T> {
  page: number
  pageCount: number
  totalItems: number
  items: T[]
}

export interface CartAdjustment {
  productId: string
  type: 'REMOVED_HIDDEN' | 'REMOVED_UNAVAILABLE' | 'CAPPED'
  requestedQuantity: number
  resultingQuantity: number
}

export interface GuestCartLine {
  productId: string
  quantity: number
}
