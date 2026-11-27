<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'
import { Input } from '@/components/ui/input'
import { useRoute } from 'vue-router'
import { getStaffOrder, staffMutate } from '@/api/staff'
import { ConfirmActionDialog } from '@/components/states'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const session = useSessionStore()
const route = useRoute()
const id = computed(() => String(route.params.orderId))
const query = useQuery({
  queryKey: computed(() => ['staff-order', id.value]),
  queryFn: () => getStaffOrder(id.value),
})
const confirm = ref<{ title: string; current: string; next: string; path: string } | null>(null)
const motive = ref('')

async function run(): Promise<void> {
  if (!confirm.value) return
  await staffMutate(
    confirm.value.path,
    'POST',
    confirm.value.title.startsWith('Cancel') ? { motive: motive.value } : undefined,
  )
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
      <Button variant="destructive" type="button" @click="confirm = { title: 'Cancel paid order', current: 'PLACED', next: 'CANCELLED', path: `/staff/orders/${id}/cancel` }">Cancel PLACED</Button>
      <Button
        v-if="session.me?.role === 'ADMIN'"
        variant="destructive"
        type="button"
        @click="confirm = { title: 'Cancel PREORDER', current: 'PREORDER', next: 'erased', path: `/staff/preorders/${id}/cancel` }"
      >
        Admin cancel PREORDER
      </Button>
    </div>
    <Input v-if="confirm?.title === 'Cancel paid order'" v-model="motive" class="mt-3 max-w-md" placeholder="Cancellation motive (min 8 characters)" />
    <ConfirmActionDialog
      :open="!!confirm"
      :title="confirm?.title ?? ''"
      :current-state="confirm?.current ?? ''"
      :resulting-state="confirm?.next ?? ''"
      :email-will-be-sent="true"
      :stock-will-change="false"
      :irreversible="true"
      :erase-permanently="confirm?.title === 'Cancel PREORDER'"
      @update:open="(v) => { if (!v) confirm = null }"
      @confirm="run"
    />
  </StaffResourceView>
</template>
