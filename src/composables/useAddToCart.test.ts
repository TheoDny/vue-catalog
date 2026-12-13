import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { addOneToCart } from '@/composables/useAddToCart'
import { queryClient } from '@/lib/queryClient'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const { sessionCart } = vi.hoisted(() => ({
  sessionCart: {
    itemCount: 4,
    lines: [],
    adjustments: [{ type: 'CAPPED' as const, productId: '1', requestedQuantity: 2, resultingQuantity: 1 }],
  },
}))

vi.mock('@/api/cart', () => ({
  addCartLine: vi.fn().mockResolvedValue(sessionCart),
}))

afterEach(() => {
  queryClient.clear()
})

describe('addOneToCart', () => {
  it('Guest add increments Pinia productId quantity', async () => {
    setActivePinia(createPinia())
    useSessionStore().setMe(null)
    await addOneToCart('p1')
    expect(useGuestCartStore().lines).toEqual([{ productId: 'p1', quantity: 1 }])
  })

  it('session add posts quantity 1', async () => {
    setActivePinia(createPinia())
    const { addCartLine } = await import('@/api/cart')
    useSessionStore().setMe({
      id: '1',
      email: 'a@b.c',
      firstName: 'A',
      lastName: 'B',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '',
      version: 1,
    })
    await addOneToCart('p1')
    expect(addCartLine).toHaveBeenCalledWith('p1', 1)
  })

  it('posts the selected quantity', async () => {
    setActivePinia(createPinia())
    const { addCartLine } = await import('@/api/cart')
    useSessionStore().setMe({
      id: '1',
      email: 'a@b.c',
      firstName: 'A',
      lastName: 'B',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '',
      version: 1,
    })
    await addOneToCart('p1', 3)
    expect(addCartLine).toHaveBeenCalledWith('p1', 3)
  })

  it('writes the returned cart onto the header badge query cache', async () => {
    setActivePinia(createPinia())
    useSessionStore().setMe({
      id: '1',
      email: 'a@b.c',
      firstName: 'A',
      lastName: 'B',
      role: 'CUSTOMER',
      photoUrl: null,
      createdAt: '',
      version: 1,
    })
    await addOneToCart('p1')
    expect(queryClient.getQueryData(['cart'])).toEqual(sessionCart)
  })
})
