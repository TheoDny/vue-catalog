import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import ProductDescriptionEditor from './ProductDescriptionEditor.vue'

describe('ProductDescriptionEditor', () => {
  it('renders the Simple toolbar without excluded tools and loads HTML', async () => {
    const wrapper = mount(ProductDescriptionEditor, {
      attachTo: document.body,
      props: {
        modelValue: '<p>Creamy oat drink</p>',
      },
    })
    await flushPromises()
    await nextTick()
    expect(wrapper.get('[data-toolbar="undo"]')).toBeTruthy()
    expect(wrapper.get('[data-toolbar="bold"]')).toBeTruthy()
    expect(wrapper.get('[data-toolbar="underline"]')).toBeTruthy()
    expect(wrapper.get('[data-toolbar="align-justify"]')).toBeTruthy()
    expect(wrapper.find('[data-toolbar="link"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Creamy oat drink')
    await wrapper.get('[data-toolbar="list"]').trigger('click')
    await nextTick()
    expect(document.body.textContent).toContain('Bullet List')
    expect(document.body.textContent).toContain('Ordered List')
    expect(document.body.textContent).not.toContain('Task List')
    await wrapper.get('[data-toolbar="heading"]').trigger('click')
    await nextTick()
    expect(document.body.textContent).toContain('Heading 1')
    wrapper.unmount()
  })

  it('marks the active heading item in the dropdown', async () => {
    const wrapper = mount(ProductDescriptionEditor, {
      attachTo: document.body,
      props: { modelValue: '<h2>Title</h2>' },
    })
    await flushPromises()
    await nextTick()
    expect(wrapper.text()).toContain('Title')
    await wrapper.get('[data-toolbar="heading"]').trigger('click')
    await nextTick()
    expect(document.body.querySelector('[data-toolbar="heading-2"]')?.getAttribute('data-selected')).toBe('true')
    expect(document.body.querySelector('[data-toolbar="heading-1"]')?.getAttribute('data-selected')).toBe('false')
    wrapper.unmount()
  })

  it('marks the active list item in the dropdown', async () => {
    const wrapper = mount(ProductDescriptionEditor, {
      attachTo: document.body,
      props: { modelValue: '<ul><li>One</li></ul>' },
    })
    await flushPromises()
    await nextTick()
    expect(wrapper.text()).toContain('One')
    await wrapper.get('[data-toolbar="list"]').trigger('click')
    await flushPromises()
    await nextTick()
    expect(document.body.querySelector('[data-toolbar="list-bullet"]')?.getAttribute('data-selected')).toBe('true')
    wrapper.unmount()
  })
})
