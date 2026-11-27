<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { ref } from 'vue'
import { getStaffInvitations, staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toastSuccess } from '@/lib/toasts'

const query = useQuery({ queryKey: ['staff-invitations'], queryFn: getStaffInvitations })
const email = ref('')
const role = ref('EMPLOYEE')

async function invite(): Promise<void> {
  await staffMutate('/staff/invitations', 'POST', { email: email.value, role: role.value })
  toastSuccess('saved')
  await query.refetch()
}
</script>

<template>
  <StaffResourceView title="Invitations" :loading="query.isPending">
    <form class="mb-6 flex max-w-lg gap-2" @submit.prevent="invite">
      <Input v-model="email" type="email" placeholder="staff@example.com" />
      <select v-model="role" class="rounded-md border px-2">
        <option>EMPLOYEE</option>
        <option>MANAGER</option>
      </select>
      <Button type="submit">Invite</Button>
    </form>
    <ul class="space-y-2">
      <li v-for="(item, index) in query.data?.items ?? []" :key="index" class="rounded-md border p-3 text-sm">
        {{ JSON.stringify(item) }}
      </li>
    </ul>
  </StaffResourceView>
</template>
