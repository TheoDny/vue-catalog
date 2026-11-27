<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getStaffOrder, staffMutate } from '@/api/staff'
import { ConfirmActionDialog } from '@/components/states'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const route = useRoute()
const id = computed(() => String(route.params.orderId))
const query = useQuery({
  queryKey: computed(() => ['staff-order', id.value]),
  queryFn: () => getStaffOrder(id.value),
})
const confirm = ref<{ title: string; current: string; next: string; path: string } | null>(null)

async function run(): Promise<void> {
  if (!confirm.value) return
  await staffMutate(confirm.value.path, 'POST')
  toastSuccess('saved')
  confirm.value = null
  await query.refetch()
}
</script>

<template>
  <StaffResourceView title="Sale order" :loading="query.isPending">
    <pre class="overflow-auto rounded-lg bg-card p-4 text-sm">{{ JSON.stringify(query.data, null, 2) }}</pre>
    <div class="mt-4 flex flex-wrap gap-2">
      <Button type="button" @click="confirm = { title: 'Start preparation', current: 'PLACED', next: 'PREPARING', path: `/staff/orders/${id}/start-preparation` }">Start preparation</Button>
      <Button type="button" @click="confirm = { title: 'Dispatch order', current: 'PREPARING', next: 'SHIPPED', path: `/staff/orders/${id}/dispatch` }">Dispatch</Button>
      <Button type="button" @click="confirm = { title: 'Mark delivered', current: 'SHIPPED', next: 'DELIVERED', path: `/staff/orders/${id}/mark-delivered` }">Mark delivered</Button>
    </div>
    <ConfirmActionDialog
      :open="!!confirm"
      :title="confirm?.title ?? ''"
      :current-state="confirm?.current ?? ''"
      :resulting-state="confirm?.next ?? ''"
      :email-will-be-sent="true"
      :stock-will-change="false"
      :irreversible="true"
      @update:open="(v) => { if (!v) confirm = null }"
      @confirm="run"
    />
  </StaffResourceView>
</template>
