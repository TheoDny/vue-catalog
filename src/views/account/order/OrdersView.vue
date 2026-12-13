<script setup lang="ts">
import { getAccountOrders } from '@/api/account'
import { EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { staffStatusClass } from '@/lib/staff/_shared/staffRecord'
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const list = ref<'CURRENT' | 'PAST'>('CURRENT')

watch(
  () => route.query.list,
  (value) => {
    list.value = value === 'PAST' ? 'PAST' : 'CURRENT'
  },
  { immediate: true },
)

const orders = useReactiveQuery({
  queryKey: computed(() => ['account-orders', list.value]),
  queryFn: () => getAccountOrders(list.value),
})

function setList(next: 'CURRENT' | 'PAST'): void {
  list.value = next
  void router.replace({ query: { list: next } })
}

const empty = computed(() => (list.value === 'PAST' ? emptyCopy.pastOrders : emptyCopy.currentOrders))
const count = computed(() => orders.data?.items.length ?? 0)
</script>

<template>
  <AccountLayout>
    <p class="text-xs text-muted-foreground">Home / My account / My orders</p>
    <h1 class="mt-2 text-[32px] font-extrabold">My orders</h1>
    <p class="mt-1 text-sm text-muted-foreground">Follow current orders or review your order history.</p>
    <div class="mt-5 flex h-18 items-center rounded-xl border bg-card px-3">
      <button
        class="inline-flex h-12 w-54 items-center justify-center rounded-md text-sm font-bold"
        :class="list === 'CURRENT' ? 'bg-hero-from text-white' : ''"
        type="button"
        @click="setList('CURRENT')"
      >
        Current orders · {{ list === 'CURRENT' ? count : '—' }}
      </button>
      <button
        class="flex-1 text-center text-sm font-bold"
        :class="list === 'PAST' ? 'rounded-md bg-hero-from py-3 text-white' : ''"
        type="button"
        @click="setList('PAST')"
      >
        Past orders
      </button>
      <div class="text-right text-xs text-muted-foreground">
        <p>Current: PREORDER, PLACED, PREPARING, SHIPPED</p>
        <p>Past: DELIVERED or CANCELLED · 20 per page</p>
      </div>
    </div>
    <p class="mt-3 text-xs text-muted-foreground">Pay, cancel, and delivery follow-up live on View details. List action is View details only.</p>
    <EmptyState
      v-if="!orders.data?.items.length"
      class="mt-6"
      :title="empty.title"
      :description="empty.description"
    />
    <article
      v-for="order in orders.data?.items ?? []"
      :key="order.id"
      class="mt-3 flex h-31 flex-wrap items-start gap-6 rounded-xl border bg-card px-6 py-4 shadow-sm"
    >
      <div class="w-52 shrink-0">
        <h3 class="text-lg font-bold">{{ order.reference }}</h3>
        <p class="mt-1 text-xs text-muted-foreground">{{ order.createdAt ?? order.status }} · {{ order.itemCount ?? '—' }} items</p>
      </div>
      <div class="w-40 shrink-0">
        <span class="inline-flex h-6.5 items-center rounded-full px-3 text-[10px] font-extrabold" :class="staffStatusClass(order.status)">
          {{ order.status }}
        </span>
      </div>
      <div class="w-32 shrink-0">
        <p class="text-sm font-bold">€{{ order.totalTtc.toFixed(2) }} TTC</p>
      </div>
      <div class="ml-auto">
        <Button class="h-9.5 w-36 font-bold" as-child>
          <RouterLink :to="`/account/orders/${order.id}`">View details</RouterLink>
        </Button>
      </div>
    </article>
  </AccountLayout>
</template>
