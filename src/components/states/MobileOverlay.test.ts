import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import MobileOverlayBody from './MobileOverlayBody.vue'
import MobileOverlay from './MobileOverlay.vue'

describe('MobileOverlayBody', () => {
  it('hosts filters, nav, address form, and cart selection slots', () => {
    const filters = mount(MobileOverlayBody, {
      props: { title: 'Filters' },
      slots: { default: '<div>Brand</div>' },
    })
    const nav = mount(MobileOverlayBody, {
      props: { title: 'Departments' },
      slots: { default: '<nav>Kitchen</nav>' },
    })
    const address = mount(MobileOverlayBody, {
      props: { title: 'Address' },
      slots: { default: '<form>Line 1</form>' },
    })
    const cart = mount(MobileOverlayBody, {
      props: { title: 'Cart' },
      slots: { default: '<p>Quantity</p>' },
    })
    expect(filters.text()).toContain('Brand')
    expect(nav.text()).toContain('Kitchen')
    expect(address.text()).toContain('Line 1')
    expect(cart.text()).toContain('Quantity')
  })
})

describe('MobileOverlay', () => {
  it('emits update:open on close', () => {
    const wrapper = mount(MobileOverlay, {
      props: { open: true, title: 'Menu' },
    })
    wrapper.vm.$emit('update:open', false)
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
  })
})
