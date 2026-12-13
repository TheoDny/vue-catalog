import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { getMe } from '@/api/me'
import { ApiError } from '@/api/errors'
import type { AccountRole, Me } from '@/api/types'

/** Pause between `GET /me` retries while the API is still waking up. */
export const SESSION_BOOT_RETRY_MS = 2000

/**
 * Signed-in identity from `GET /me`. Not persisted; cookie is HttpOnly.
 */
export const useSessionStore = defineStore('session', () => {
  const me = ref<Me | null>(null)
  const loaded = ref(false)
  let inflight: Promise<void> | null = null

  const isGuest = computed(() => loaded.value && me.value === null)
  const role = computed<AccountRole | null>(() => me.value?.role ?? null)
  const isCustomer = computed(() => me.value?.role === 'CUSTOMER')
  const isStaff = computed(() => {
    const r = me.value?.role
    return r === 'EMPLOYEE' || r === 'MANAGER' || r === 'ADMIN'
  })

  async function load(): Promise<void> {
    if (inflight) return inflight
    inflight = (async () => {
      try {
        me.value = await getMe()
        loaded.value = true
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          me.value = null
          loaded.value = true
          return
        }
        throw error
      } finally {
        inflight = null
      }
    })()
    return inflight
  }

  /** Boot: retry `GET /me` until success or Guest `401`. */
  async function loadUntilReady(): Promise<void> {
    while (!loaded.value) {
      try {
        await load()
      } catch {
        await new Promise((resolve) => setTimeout(resolve, SESSION_BOOT_RETRY_MS))
      }
    }
  }

  function setMe(next: Me | null): void {
    me.value = next
    loaded.value = true
  }

  function clear(): void {
    me.value = null
  }

  return { me, loaded, isGuest, role, isCustomer, isStaff, load, loadUntilReady, setMe, clear }
})
