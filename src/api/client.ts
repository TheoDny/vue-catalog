import { ApiError } from '@/api/errors'
import type { ApiErrorBody } from '@/api/types'

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/**
 * Origin + `/api/v1` prefix for JSON calls. Reads `VITE_API_BASE_URL`.
 */
export function apiBaseUrl(): string {
  const origin = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:8080')
  return `${origin.replace(/\/$/, '')}/api/v1`
}

export interface ApiRequestOptions {
  method?: string
  body?: unknown
  signal?: AbortSignal
}

/**
 * Native `fetch` wrapper: `credentials: 'include'`, CSRF header on mutations,
 * JSON error envelope as `ApiError`.
 */
export async function api<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase()
  const headers = new Headers()
  headers.set('Accept', 'application/json')

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  if (options.body !== undefined && !isFormData) {
    headers.set('Content-Type', 'application/json')
  }
  if (MUTATING.has(method)) {
    headers.set('X-Catalog-Request', '1')
  }
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (timeZone) {
    headers.set('X-Time-Zone', timeZone)
  }

  const response = await fetch(`${apiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`, {
    method,
    headers,
    credentials: 'include',
    signal: options.signal,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
  })

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let payload: unknown
  if (text) {
    try {
      payload = JSON.parse(text) as unknown
    } catch {
      throw new ApiError(response.status, 'INVALID_JSON', 'Response was not JSON')
    }
  }

  if (!response.ok) {
    throw toApiError(response.status, payload)
  }

  return payload as T
}

function toApiError(status: number, payload: unknown): ApiError {
  const body = payload as ApiErrorBody | undefined
  const error = body?.error
  return new ApiError(
    status,
    error?.code ?? 'UNKNOWN',
    error?.message ?? 'Request failed',
    error?.details ?? {},
  )
}

/** GET `/health` — used in bootstrap tests. */
export function getHealth(): Promise<{ status: string }> {
  return api('/health')
}
