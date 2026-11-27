<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getStaffMovements } from '@/api/staff'
import { EmptyState, emptyCopy } from '@/components/states'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['stock-movements'], queryFn: () => getStaffMovements() })
</script>

<template>
  <StaffResourceView title="Stock movements" :loading="query.isPending">
    <EmptyState
      v-if="!query.data?.items.length"
      :title="emptyCopy.stockMovements.title"
      :description="emptyCopy.stockMovements.description"
    />
    <ul v-else class="space-y-2">
      <li v-for="item in query.data.items" :key="String(item.id)" class="rounded-md border p-3 text-sm">
        {{ JSON.stringify(item) }}
      </li>
    </ul>
  </StaffResourceView>
</template>
