<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getStaffAccounts, staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'

const query = useQuery({ queryKey: ['staff-accounts'], queryFn: getStaffAccounts })

async function setRole(accountId: string, role: 'EMPLOYEE' | 'MANAGER'): Promise<void> {
  await staffMutate(`/staff/accounts/${accountId}/role`, 'PATCH', { role })
  toastSuccess('role-changed')
  await query.refetch()
}
</script>

<template>
  <StaffResourceView title="Staff roles" :loading="query.isPending">
    <ul class="space-y-3">
      <li v-for="item in query.data?.items ?? []" :key="String((item as { id: string }).id)" class="flex items-center justify-between rounded-md border p-3">
        <span>{{ JSON.stringify(item) }}</span>
        <div class="flex gap-2">
          <Button size="sm" type="button" @click="setRole((item as { id: string }).id, 'EMPLOYEE')">Employee</Button>
          <Button size="sm" type="button" @click="setRole((item as { id: string }).id, 'MANAGER')">Manager</Button>
        </div>
      </li>
    </ul>
  </StaffResourceView>
</template>
