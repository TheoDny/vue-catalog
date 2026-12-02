import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HomePage from './HomePage.vue'

describe('HomePage', () => {
  it('renders storefront Home without navigation in preview', () => {
    const wrapper = mount(HomePage, {
      props: {
        preview: true,
        home: {
          topLevelCategories: [{ id: 'g', name: 'Grocery', slug: 'grocery' }],
          carousel: [{ id: 's1', imageUrl: 'https://cdn.example/autumn.webp', href: '/catalog?category=pantry' }],
          selections: { description: 'Everyday picks', products: [] },
        },
      },
      global: {
        stubs: {
          Carousel: { template: '<div class="carousel"><slot /></div>' },
          CarouselContent: { template: '<div><slot /></div>' },
          CarouselItem: { template: '<div><slot /></div>' },
          CarouselNext: true,
          CarouselPrevious: true,
          RouterLink: { template: '<a class="nav-link"><slot /></a>' },
        },
      },
    })
    expect(wrapper.text()).toContain('Shop by category')
    expect(wrapper.text()).toContain('Grocery')
    expect(wrapper.text()).toContain('Our selections')
    expect(wrapper.findAll('a.nav-link')).toHaveLength(0)
    wrapper.unmount()
  })
})
