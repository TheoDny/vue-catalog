import { QueryClient, VueQueryPlugin, keepPreviousData } from '@tanstack/vue-query'
import { flushPromises, mount } from '@vue/test-utils'
import { computed, defineComponent, ref } from 'vue'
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

  it('keeps previous rows when the query key changes with keepPreviousData', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    let resolveNext: ((value: { items: { id: string }[] }) => void) | undefined
    const Comp = defineComponent({
      setup() {
        const suffix = ref('a')
        const query = useReactiveQuery({
          queryKey: computed(() => ['reactive-query-placeholder', suffix.value]),
          queryFn: () =>
            suffix.value === 'a'
              ? Promise.resolve({ items: [{ id: 'a' }] })
              : new Promise<{ items: { id: string }[] }>((resolve) => {
                  resolveNext = resolve
                }),
          placeholderData: keepPreviousData,
        })
        return { query, suffix }
      },
      template: `
        <div>
          <span v-if="query.isPending && !query.data" data-testid="pending">pending</span>
          <span v-else data-testid="id">{{ query.data.items[0].id }}</span>
        </div>
      `,
    })
    const wrapper = mount(Comp, {
      global: { plugins: [[VueQueryPlugin, { queryClient }]] },
    })
    await flushPromises()
    expect(wrapper.get('[data-testid="id"]').text()).toBe('a')
    wrapper.vm.suffix = 'b'
    await flushPromises()
    expect(wrapper.get('[data-testid="id"]').text()).toBe('a')
    expect(wrapper.find('[data-testid="pending"]').exists()).toBe(false)
    resolveNext?.({ items: [{ id: 'b' }] })
    await flushPromises()
    expect(wrapper.get('[data-testid="id"]').text()).toBe('b')
  })
})
