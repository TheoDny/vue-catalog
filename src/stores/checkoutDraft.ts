import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CheckoutRequest } from '@/lib/checkout/checkoutRequest'

/** In-memory checkout body between preview and confirm (not persisted). */
export const useCheckoutDraftStore = defineStore('checkoutDraft', () => {
  const request = ref<CheckoutRequest | null>(null)
  const selectedProductIds = ref<string[] | null>(null)

  function save(next: CheckoutRequest): void {
    request.value = next
  }

  function setSelection(ids: string[]): void {
    selectedProductIds.value = ids
  }

  function clear(): void {
    request.value = null
    selectedProductIds.value = null
  }

  return { request, selectedProductIds, save, setSelection, clear }
})
