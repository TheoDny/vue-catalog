import { copyForErrorCode } from '@/components/states/accessCopy'
import { ApiError } from '@/api/errors'

export function sessionExpiryState(error: unknown) {
  if (error instanceof ApiError) {
    return copyForErrorCode(error.code, error.status)
  }
  return copyForErrorCode('UNKNOWN')
}
