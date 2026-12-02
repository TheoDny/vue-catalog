import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import StaffKpiGrid from './StaffKpiGrid.vue'

describe('StaffKpiGrid', () => {
  it('runs the item onClick and marks the tile as pressed when active', async () => {
    const onClick = vi.fn()
    const wrapper = mount(StaffKpiGrid, {
      props: {
        items: [
          { label: 'IN_TRANSIT', value: 4, hint: 'sale order SHIPPED', dotClass: 'bg-primary', onClick, active: true },
          { label: 'TOTAL', value: 10, dotClass: 'bg-muted' },
        ],
      },
    })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]!.attributes('aria-pressed')).toBe('true')
    await buttons[0]!.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    expect(wrapper.findAll('article')).toHaveLength(1)
    wrapper.unmount()
  })
})
