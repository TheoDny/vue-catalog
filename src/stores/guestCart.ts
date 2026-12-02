import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { GuestCartLine } from '@/api/types'
import { dropSelectedLines } from '@/lib/cart/guestCartLines'

/**
 * Guest cart persisted on the device (product id + quantity only).
 * Session carts stay on the API.
 */
export const useGuestCartStore = defineStore(
  'guestCart',
  () => {
    const lines = ref<GuestCartLine[]>([])

    const itemCount = computed(() =>
      lines.value.reduce((sum, line) => sum + line.quantity, 0),
    )

    function add(productId: string, quantity = 1): void {
      const existing = lines.value.find((line) => line.productId === productId)
      if (existing) {
        existing.quantity += quantity
      } else {
        lines.value.push({ productId, quantity })
      }
    }

    function setQuantity(productId: string, quantity: number): void {
      if (quantity <= 0) {
        lines.value = lines.value.filter((line) => line.productId !== productId)
        return
      }
      const existing = lines.value.find((line) => line.productId === productId)
      if (existing) {
        existing.quantity = quantity
      } else {
        lines.value.push({ productId, quantity })
      }
    }

    function remove(productId: string): void {
      lines.value = lines.value.filter((line) => line.productId !== productId)
    }

    function removeMany(productIds: string[]): void {
      lines.value = dropSelectedLines(lines.value, productIds)
    }

    function clear(): void {
      lines.value = []
    }

    return { lines, itemCount, add, setQuantity, remove, removeMany, clear }
  },
  {
    persist: true,
  },
)
