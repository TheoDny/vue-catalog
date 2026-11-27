import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ConfirmChecklist from './ConfirmChecklist.vue'

const checklist = {
  currentState: 'PREPARING',
  resultingState: 'SHIPPED',
  emailWillBeSent: true,
  stockWillChange: false,
  irreversible: true,
}

describe('ConfirmChecklist', () => {
  it('requires the five checklist facts as props', () => {
    const wrapper = mount(ConfirmChecklist, { props: checklist })
    expect(wrapper.text()).toContain('Current state: PREPARING')
    expect(wrapper.text()).toContain('Resulting state: SHIPPED')
    expect(wrapper.text()).toContain('An email will be sent.')
    expect(wrapper.text()).toContain('Stock will not change.')
    expect(wrapper.text()).toContain('This action is irreversible.')
  })

  it('includes permanently erased for Admin PREORDER cancel', () => {
    const wrapper = mount(ConfirmChecklist, {
      props: { ...checklist, erasePermanently: true },
    })
    expect(wrapper.text()).toContain('permanently erased')
  })
})
