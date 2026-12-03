import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { addOneToCart } from '@/composables/useAddToCart'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

vi.mock('@/api/cart', () => ({
  addCartLine: vi.fn().mockResolvedValue({ itemCount: 1, lines: [], adjustments: [{ type: 'CAPPED', productId: '1', requestedQuantity: 2, resultingQuantity: 1 }] }),
}))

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
})
