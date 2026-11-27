import { api } from '@/api/client'
import type { Me } from '@/api/types'

/** GET `/me` — current session identity. `401` when Guest. */
export function getMe(): Promise<Me> {
  return api<Me>('/me')
}
