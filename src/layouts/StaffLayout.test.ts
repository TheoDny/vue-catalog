import type { Me } from '@/api/types'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { visibleNav } from '@/lib/staff/_shared/staffNav'
import { useSessionStore } from '@/stores/session'

const adminMe: Me = {
  id: '1',
  email: 'ada@example.com',
  firstName: 'Ada',
  lastName: 'Lovelace',
  role: 'ADMIN',
  photoUrl: null,
  createdAt: '2026-01-01T00:00:00Z',
  version: 1,
}

function mountLayout() {
  setActivePinia(createPinia())
  const session = useSessionStore()
  session.setMe(adminMe)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
  })
  const wrapper = mount(StaffLayout, {
    attachTo: document.body,
    slots: { default: '<p>Stock list</p>' },
    global: {
      plugins: [router],
      stubs: {
        teleport: true,
        ScrollArea: { template: '<div><slot /></div>' },
      },
    },
  })
  return { wrapper, router }
}

describe('StaffLayout mobile nav', () => {
  it('keeps the same nav items in the sheet as the desktop aside, with no extra routes', async () => {
    const { wrapper } = mountLayout()
    const expected = [
      ...visibleNav('ADMIN').operations,
      ...visibleNav('ADMIN').catalog,
      ...visibleNav('ADMIN').admin,
    ].map((item) => item.to)

    expect(wrapper.get('[aria-label="Open navigation"]').classes()).toContain('md:hidden')
    expect(wrapper.get('aside').classes()).toContain('hidden')
    expect(wrapper.get('aside').classes()).toContain('md:flex')
    expect(wrapper.text()).toContain('Stock list')
    expect(wrapper.text()).toContain('Ada')

    await wrapper.get('[aria-label="Open navigation"]').trigger('click')
    await nextTick()

    const hrefs = wrapper
      .findAll('a')
      .map((a) => a.attributes('href'))
      .filter((href): href is string => Boolean(href) && href.startsWith('/staff/') && href !== '/staff/profile')
    const unique = [...new Set(hrefs)]
    expect(unique.sort()).toEqual([...expected].sort())
    expect(unique).toHaveLength(expected.length)
    wrapper.unmount()
  })
})
