import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import App, { SESSION_BOOT_SPINNER_MS } from './App.vue'
import { useSessionStore } from '@/stores/session'

const stubs = {
  RouterView: { name: 'RouterView', template: '<div />' },
  Toaster: { name: 'Toaster', template: '<div />' },
  ConfirmDialogHost: { name: 'ConfirmDialogHost', template: '<div />' },
}

function mountApp() {
  setActivePinia(createPinia())
  return mount(App, { global: { stubs } })
}

describe('App session boot', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('hides the boot spinner until GET /me has been pending for 3 seconds', async () => {
    vi.useFakeTimers()
    const wrapper = mountApp()

    expect(wrapper.find('[data-testid="session-boot"]').exists()).toBe(false)

    await vi.advanceTimersByTimeAsync(SESSION_BOOT_SPINNER_MS - 1)
    expect(wrapper.find('[data-testid="session-boot"]').exists()).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    expect(wrapper.find('[data-testid="session-boot"]').exists()).toBe(true)
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('En attente de la réponse du serveur')
  })

  it('never shows the boot spinner when GET /me settles first', async () => {
    vi.useFakeTimers()
    const wrapper = mountApp()

    useSessionStore().setMe(null)
    await nextTick()
    await vi.advanceTimersByTimeAsync(SESSION_BOOT_SPINNER_MS)

    expect(wrapper.find('[data-testid="session-boot"]').exists()).toBe(false)
    expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
  })
})
