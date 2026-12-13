import { afterEach, describe, expect, it, vi } from 'vitest'
import { deleteMePhoto } from '@/api/account'

describe('staff profile photo API', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('remove calls DELETE /me/photo', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    await deleteMePhoto()
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/api/v1/me/photo')
    expect(init.method).toBe('DELETE')
    expect(init.credentials).toBe('include')
  })
})
