import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HomePage from './HomePage.vue'

describe('HomePage', () => {
  it('renders storefront Home without navigation in preview', () => {
    const wrapper = mount(HomePage, {
      props: {
        preview: true,
        home: {
          topLevelCategories: [{ id: 'g', name: 'Grocery', slug: 'grocery', description: 'Food' }],
          carousel: [
            {
              id: 's1',
              imageUrl: 'https://cdn.example/autumn.webp',
              href: '/catalog?category=pantry',
              kicker: 'LISTEN IN',
              title: 'Pantry picks',
              ctaLabel: 'Shop pantry',
            },
          ],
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
    expect(wrapper.text()).toContain('Pantry picks')
    expect(wrapper.text()).toContain('Shop pantry')
    expect(wrapper.findAll('a.nav-link')).toHaveLength(0)
    wrapper.unmount()
  })

  it('omits the carousel button when ctaLabel is blank', () => {
    const wrapper = mount(HomePage, {
      props: {
        preview: true,
        home: {
          topLevelCategories: [{ id: 'g', name: 'Grocery', slug: 'grocery', description: 'Food' }],
          carousel: [
            {
              id: 's1',
              imageUrl: 'https://cdn.example/autumn.webp',
              href: '/catalog?category=pantry',
              title: 'Pantry picks',
            },
          ],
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
    expect(wrapper.text()).toContain('Pantry picks')
    expect(wrapper.text()).not.toContain('Shop pantry')
    wrapper.unmount()
  })
})
