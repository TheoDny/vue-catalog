<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getStaffSupplier } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const route = useRoute()
const id = computed(() => String(route.params.supplierId))
const query = useQuery({
  queryKey: computed(() => ['staff-supplier', id.value]),
  queryFn: () => getStaffSupplier(id.value),
})
</script>

<template>
  <StaffResourceView title="Supplier" :loading="query.isPending">
    <pre class="overflow-auto rounded-lg bg-card p-4 text-sm">{{ JSON.stringify(query.data, null, 2) }}</pre>
  </StaffResourceView>
</template>
