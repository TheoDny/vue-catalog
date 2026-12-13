import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import MultiFilterCombobox from './MultiFilterCombobox.vue'

const options = [
  { value: '1', label: 'Nord Pulse Over-Ear' },
  { value: '2', label: 'Atlas Boom' },
  { value: '3', label: 'Lumen Kettle' },
  { value: '4', label: 'Helio Lamp' },
  { value: '5', label: 'Kite Mug' },
]

describe('MultiFilterCombobox', () => {
  it('shows truncated badges and an N more badge', async () => {
    const selected = ref(['1', '2', '3', '4', '5'])
    const wrapper = mount(MultiFilterCombobox, {
      attachTo: document.body,
      props: {
        options,
        placeholder: 'All products',
        modelValue: selected.value,
        'onUpdate:modelValue': (value: string[]) => {
          selected.value = value
        },
      },
    })
    expect(wrapper.text()).toContain('Nord Pulse…')
    expect(wrapper.text()).toContain('1 more')
    wrapper.unmount()
  })

  it('toggles an option into and out of the selection', async () => {
    const Host = defineComponent({
      components: { MultiFilterCombobox },
      setup() {
        const selected = ref<string[]>([])
        return { selected }
      },
      template: `
        <MultiFilterCombobox
          v-model="selected"
          :options="[{ value: 'sale', label: 'SALE_RESERVED' }]"
          placeholder="All reasons"
        />
      `,
    })
    const wrapper = mount(Host, { attachTo: document.body })
    await wrapper.get('button').trigger('click')
    await nextTick()
    const option = document.body.querySelector('[role="option"]')
    expect(option).toBeTruthy()
    option?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.vm.selected).toEqual(['sale'])
    option?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.vm.selected).toEqual([])
    wrapper.unmount()
  })

  it('shows thumbnail and brand on product options', async () => {
    const wrapper = mount(MultiFilterCombobox, {
      attachTo: document.body,
      props: {
        options: [
          {
            value: 'p1',
            label: 'Oat granola',
            brand: 'Acre',
            imageUrl: 'http://cdn/oat.png',
          },
        ],
        placeholder: 'All products',
        modelValue: [],
      },
    })
    await wrapper.get('button').trigger('click')
    await nextTick()
    const option = document.body.querySelector('[role="option"]')
    expect(option?.textContent).toContain('Oat granola')
    expect(option?.textContent).toContain('Acre')
    expect(option?.querySelector('img')?.getAttribute('src')).toBe('http://cdn/oat.png')
    wrapper.unmount()
  })
})
