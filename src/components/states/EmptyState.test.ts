import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { Button } from '@/components/ui/button'
import EmptyState from './EmptyState.vue'
import PageSkeleton from './PageSkeleton.vue'
import { emptyCopy } from './emptyCopy'
import { h } from 'vue'

describe('PageSkeleton', () => {
  it('renders a cards layout variant', () => {
    const wrapper = mount(PageSkeleton, { props: { variant: 'cards' } })
    expect(wrapper.find('[data-testid="skeleton-cards"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="skeleton-table"]').exists()).toBe(false)
  })

  it('renders a table layout variant', () => {
    const wrapper = mount(PageSkeleton, { props: { variant: 'table' } })
    expect(wrapper.find('[data-testid="skeleton-table"]').exists()).toBe(true)
  })
})

describe('EmptyState', () => {
  it('requires specific copy and a next-action slot', () => {
    const wrapper = mount(EmptyState, {
      props: {
        title: emptyCopy.cart.title,
        description: emptyCopy.cart.description,
      },
      slots: {
        action: () => h(Button, {}, () => 'Open catalog'),
      },
    })
    expect(wrapper.text()).toContain('Your cart is empty')
    expect(wrapper.text()).not.toContain('nothing here')
    expect(wrapper.text()).toContain('Open catalog')
    expect(wrapper.find('.rounded-full').exists()).toBe(true)
  })
})
