import { refDebounced } from '@vueuse/core'
import { computed, nextTick, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

/** Pause after the last keystroke before a search term is applied. */
export const SEARCH_DEBOUNCE_MS = 500

/**
 * Immediate input value plus a delayed copy for list queries and filters.
 * Bind `search` to the field; use `debouncedSearch` in the query key or client filter.
 * `isSearching` is true from the first keystroke until the applied term matches,
 * and until a tracked remote fetch finishes (`trackFetching`).
 */
export function useDebouncedSearch(initial = ''): {
  search: Ref<string>
  debouncedSearch: Ref<string>
  isSearching: Ref<boolean>
  trackFetching: (isFetching: MaybeRefOrGetter<boolean>) => void
} {
  const search = ref(initial)
  const debouncedSearch = refDebounced(search, SEARCH_DEBOUNCE_MS)
  const remotePending = ref(false)

  function trackFetching(isFetching: MaybeRefOrGetter<boolean>): void {
    watch(
      debouncedSearch,
      async () => {
        remotePending.value = true
        await nextTick()
        if (!toValue(isFetching)) remotePending.value = false
      },
      { flush: 'sync' },
    )
    watch(
      () => toValue(isFetching),
      (fetching) => {
        if (!fetching) remotePending.value = false
      },
    )
  }

  const isSearching = computed(() => search.value !== debouncedSearch.value || remotePending.value)

  return { search, debouncedSearch, isSearching, trackFetching }
}
