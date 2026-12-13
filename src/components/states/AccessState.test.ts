import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { Button } from '@/components/ui/button'
import AccessState from './AccessState.vue'
import { accessCopy, copyForErrorCode } from './accessCopy'

describe('AccessState', () => {
  it('renders 403 recovery CTA without extra payload fields', () => {
    const wrapper = mount(AccessState, {
      props: accessCopy.forbidden,
      slots: { action: () => h(Button, {}, () => 'Go to allowed area') },
    })
    expect(wrapper.text()).toContain('You cannot open this area')
    expect(wrapper.text()).toContain('Go to allowed area')
    expect(wrapper.text()).not.toContain('orderId')
    expect(wrapper.text()).not.toContain('MC-')
  })

  it('renders 404 recovery CTA', () => {
    const wrapper = mount(AccessState, {
      props: accessCopy.notFound,
      slots: { action: () => h(Button, {}, () => 'Return home') },
    })
    expect(wrapper.text()).toContain('This page cannot be found')
    expect(wrapper.text()).toContain('Return home')
  })

  it('renders 401 session expired CTA', () => {
    const wrapper = mount(AccessState, {
      props: accessCopy.sessionExpired,
      slots: { action: () => h(Button, {}, () => 'Go to login') },
    })
    expect(wrapper.text()).toContain('Session expired')
    expect(wrapper.text()).toContain('Go to login')
  })

  it('maps VERSION_CONFLICT to DATA CHANGED copy', () => {
    expect(copyForErrorCode('VERSION_CONFLICT', 409)).toMatchObject({ eyebrow: 'DATA CHANGED' })
    expect(copyForErrorCode('VERSION_CONFLICT').title).toBe('Your changes conflict')
  })
})
