<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getStaffSuppliers } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['staff-suppliers'], queryFn: () => getStaffSuppliers() })
</script>

<template>
  <StaffResourceView title="Suppliers" :loading="query.isPending">
    <ul class="space-y-2">
      <li v-for="item in query.data?.items ?? []" :key="String(item.id)">
        <RouterLink :to="`/staff/suppliers/${item.id}`">{{ item.name ?? item.id }}</RouterLink>
      </li>
    </ul>
  </StaffResourceView>
</template>
