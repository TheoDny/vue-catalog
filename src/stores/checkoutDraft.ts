import { defineStore } from 'pinia'
import { ref } from 'vue'

/** In-memory selected cart lines for checkout (not persisted). */
export const useCheckoutDraftStore = defineStore('checkoutDraft', () => {
  const selectedProductIds = ref<string[] | null>(null)

  function setSelection(ids: string[]): void {
    selectedProductIds.value = ids
  }

  function clear(): void {
    selectedProductIds.value = null
  }

  return { selectedProductIds, setSelection, clear }
})
