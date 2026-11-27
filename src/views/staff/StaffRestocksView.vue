<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getStaffRestocks } from '@/api/staff'
import { EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['staff-restocks'], queryFn: () => getStaffRestocks() })
</script>

<template>
  <StaffResourceView title="Restocks" :loading="query.isPending">
    <Button as-child class="mb-4"><RouterLink to="/staff/restocks/new">New draft</RouterLink></Button>
    <EmptyState
      v-if="!query.data?.items.length"
      :title="emptyCopy.restocks.title"
      :description="emptyCopy.restocks.description"
    />
    <ul v-else class="space-y-2">
      <li v-for="item in query.data.items" :key="String(item.id)">
        <RouterLink :to="`/staff/restocks/${item.id}`">{{ item.id }} · {{ item.status }}</RouterLink>
      </li>
    </ul>
  </StaffResourceView>
</template>
