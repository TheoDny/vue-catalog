import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, getHealth } from '@/api/client'
import { ApiError } from '@/api/errors'

describe('api client', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sends credentials include and CSRF header on mutations', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await api('/auth/login', { method: 'POST', body: { email: 'a@b.c', password: 'x' } })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/api/v1/auth/login')
    expect(init.credentials).toBe('include')
    const headers = new Headers(init.headers)
    expect(headers.get('X-Catalog-Request')).toBe('1')
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  it('does not send CSRF header on GET', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'UP' }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await getHealth()

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const headers = new Headers(init.headers)
    expect(headers.get('X-Catalog-Request')).toBeNull()
    expect(init.credentials).toBe('include')
  })

  it('treats register success as HTTP 201', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ me: { role: 'CUSTOMER' }, adjustments: [], transferredPreorderId: null }), {
        status: 201,
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const body = await api('/auth/register', { method: 'POST', body: {} })
    expect(body).toMatchObject({ me: { role: 'CUSTOMER' } })
  })

  it('throws ApiError with CSRF code from the JSON envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ error: { code: 'CSRF', message: 'Missing header', details: {} } }),
          { status: 400 },
        ),
      ),
    )

    await expect(api('/cart/lines', { method: 'POST', body: {} })).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'CSRF',
    } satisfies Partial<ApiError>)
  })

  it('throws ApiError when the body is not JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html>proxy</html>', { status: 502 })),
    )
    await expect(api('/health')).rejects.toMatchObject({
      name: 'ApiError',
      status: 502,
      code: 'INVALID_JSON',
    } satisfies Partial<ApiError>)
  })
})
