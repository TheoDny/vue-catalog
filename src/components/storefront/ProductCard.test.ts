import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import ProductCard from './ProductCard.vue'

vi.mock('@/composables/useAddToCart', () => ({
  addOneToCart: vi.fn(),
}))

const product = {
  id: 'oat',
  name: 'Organic oat granola',
  brand: 'Acre',
  priceTtc: 8.9,
  stockQuantity: 12,
}

describe('ProductCard', () => {
  it('does not add to cart or render a product link in preview', async () => {
    const { addOneToCart } = await import('@/composables/useAddToCart')
    const wrapper = mount(ProductCard, {
      props: { product, preview: true },
      global: { stubs: { RouterLink: { template: '<a class="product-link"><slot /></a>' } } },
    })
    expect(wrapper.find('a.product-link').exists()).toBe(false)
    await wrapper.get('button').trigger('click')
    expect(addOneToCart).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('shows the product image after the parent fills primaryImageUrl', async () => {
    const wrapper = mount(ProductCard, {
      props: { product, preview: true },
      global: { stubs: { RouterLink: { template: '<a class="product-link"><slot /></a>' } } },
    })
    expect(wrapper.find('img').exists()).toBe(false)
    await wrapper.setProps({
      product: { ...product, primaryImageUrl: 'http://localhost:3902/oat.png' },
    })
    expect(wrapper.get('img').attributes('src')).toBe('http://localhost:3902/oat.png')
    wrapper.unmount()
  })
})
