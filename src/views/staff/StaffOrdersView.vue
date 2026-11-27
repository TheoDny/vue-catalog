<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getStaffOrders } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['staff-orders'], queryFn: () => getStaffOrders() })
</script>

<template>
  <StaffResourceView title="Sale orders" :loading="query.isPending">
    <ul class="space-y-2">
      <li v-for="item in query.data?.items ?? []" :key="String(item.id)">
        <RouterLink :to="`/staff/orders/${item.id}`">{{ item.reference ?? item.id }} · {{ item.status }}</RouterLink>
      </li>
    </ul>
  </StaffResourceView>
</template>
