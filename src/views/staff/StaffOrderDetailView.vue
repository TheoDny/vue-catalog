<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getStaffOrder } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const route = useRoute()
const id = computed(() => String(route.params.orderId))
const query = useQuery({
  queryKey: computed(() => ['staff-order', id.value]),
  queryFn: () => getStaffOrder(id.value),
})
</script>

<template>
  <StaffResourceView title="Sale order" :loading="query.isPending">
    <pre class="overflow-auto rounded-lg bg-card p-4 text-sm">{{ JSON.stringify(query.data, null, 2) }}</pre>
    <div class="mt-4 flex flex-wrap gap-2">
      <slot name="actions" :order-id="id" :order="query.data" />
    </div>
  </StaffResourceView>
</template>
