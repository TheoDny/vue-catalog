<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getStaffRestock, staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'

const route = useRoute()
const id = computed(() => String(route.params.restockId))
const query = useQuery({
  queryKey: computed(() => ['staff-restock', id.value]),
  queryFn: () => getStaffRestock(id.value),
})

async function send(): Promise<void> {
  await staffMutate(`/staff/restocks/${id.value}/send`, 'POST')
  toastSuccess('saved')
  await query.refetch()
}
</script>

<template>
  <StaffResourceView title="Restock" :loading="query.isPending">
    <pre class="overflow-auto rounded-lg bg-card p-4 text-sm">{{ JSON.stringify(query.data, null, 2) }}</pre>
    <div class="mt-4 flex gap-3">
      <Button type="button" @click="send">Send to supplier</Button>
      <Button variant="outline" as-child>
        <RouterLink :to="`/staff/restocks/${id}/decision`">Decision</RouterLink>
      </Button>
    </div>
  </StaffResourceView>
</template>
