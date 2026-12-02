import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
import { useReactiveQuery } from '@/composables/useReactiveQuery'

describe('useReactiveQuery', () => {
  it('unwraps isPending and data so templates can leave the skeleton', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const Comp = defineComponent({
      setup() {
        const query = useReactiveQuery({
          queryKey: ['reactive-query-test'],
          queryFn: async () => ({ items: [{ id: '1' }] }),
        })
        return { query }
      },
      template: `
        <div>
          <span v-if="query.isPending" data-testid="pending">pending</span>
          <span v-else data-testid="count">{{ query.data.items.length }}</span>
        </div>
      `,
    })
    const wrapper = mount(Comp, {
      global: { plugins: [[VueQueryPlugin, { queryClient }]] },
    })
    expect(wrapper.get('[data-testid="pending"]').text()).toBe('pending')
    await flushPromises()
    expect(wrapper.get('[data-testid="count"]').text()).toBe('1')
  })
})
