import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LoadingButton from './LoadingButton.vue'

describe('LoadingButton', () => {
  it('renders the slot and stays enabled when idle', () => {
    const wrapper = mount(LoadingButton, { slots: { default: 'Pay' } })
    expect(wrapper.text()).toContain('Pay')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-busy')).toBe('false')
  })

  it('shows the spinner, disables the control, and keeps the label while loading', () => {
    const wrapper = mount(LoadingButton, {
      props: { loading: true },
      slots: { default: 'Pay' },
    })
    expect(wrapper.text()).toContain('Pay')
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
  })

  it('stays disabled when disabled without loading', () => {
    const wrapper = mount(LoadingButton, {
      props: { disabled: true },
      slots: { default: 'Pay' },
    })
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(wrapper.attributes('disabled')).toBeDefined()
  })
})
