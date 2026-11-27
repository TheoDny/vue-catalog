<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getAccountOrders } from '@/api/account'
import { EmptyState, emptyCopy } from '@/components/states'
import AccountLayout from '@/layouts/AccountLayout.vue'

const orders = useQuery({ queryKey: ['account-orders'], queryFn: () => getAccountOrders() })
</script>

<template>
  <AccountLayout>
    <h1 class="text-2xl font-bold">Orders</h1>
    <EmptyState
      v-if="!orders.data?.items.length"
      :title="emptyCopy.currentOrders.title"
      :description="emptyCopy.currentOrders.description"
    />
    <ul v-else class="mt-6 space-y-3">
      <li v-for="order in orders.data.items" :key="order.id" class="rounded-lg border bg-card p-4">
        <RouterLink :to="`/account/orders/${order.id}`" class="font-medium">{{ order.reference }}</RouterLink>
        <p class="text-sm text-muted-foreground">{{ order.status }} · {{ order.totalTtc.toFixed(2) }} €</p>
      </li>
    </ul>
  </AccountLayout>
</template>
