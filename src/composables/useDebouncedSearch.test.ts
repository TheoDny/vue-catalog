import { nextTick, ref } from 'vue'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { SEARCH_DEBOUNCE_MS, useDebouncedSearch } from '@/composables/useDebouncedSearch'

describe('useDebouncedSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('updates the input immediately and applies the term after 500ms of idle typing', async () => {
    const { search, debouncedSearch, isSearching } = useDebouncedSearch()
    search.value = 'a'
    search.value = 'ab'
    search.value = 'abc'
    expect(search.value).toBe('abc')
    expect(debouncedSearch.value).toBe('')
    expect(isSearching.value).toBe(true)
    await nextTick()
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1)
    expect(debouncedSearch.value).toBe('')
    expect(isSearching.value).toBe(true)
    vi.advanceTimersByTime(1)
    expect(debouncedSearch.value).toBe('abc')
    expect(isSearching.value).toBe(false)
  })

  it('restarts the wait when the user keeps typing', async () => {
    const { search, debouncedSearch } = useDebouncedSearch()
    search.value = 'sk'
    await nextTick()
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 50)
    search.value = 'sku'
    await nextTick()
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1)
    expect(debouncedSearch.value).toBe('')
    vi.advanceTimersByTime(1)
    expect(debouncedSearch.value).toBe('sku')
  })

  it('stays searching until a tracked fetch finishes after the debounce', async () => {
    const fetching = ref(false)
    const { search, isSearching, trackFetching } = useDebouncedSearch()
    trackFetching(fetching)
    search.value = 'sku'
    expect(isSearching.value).toBe(true)
    await nextTick()
    vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS)
    fetching.value = true
    await nextTick()
    expect(isSearching.value).toBe(true)
    fetching.value = false
    await nextTick()
    expect(isSearching.value).toBe(false)
  })
})
