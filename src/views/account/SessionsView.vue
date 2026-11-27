<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getMeSessions, revokeSession } from '@/api/account'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'

const sessions = useQuery({ queryKey: ['me-sessions'], queryFn: getMeSessions })

async function revoke(id: string): Promise<void> {
  await revokeSession(id)
  toastSuccess('session-revoked')
  await sessions.refetch()
}
</script>

<template>
  <AccountLayout>
    <h1 class="text-2xl font-bold">Sessions</h1>
    <ul class="mt-6 space-y-3">
      <li v-for="item in sessions.data?.items ?? []" :key="item.id" class="flex items-center justify-between rounded-lg border bg-card p-3">
        <div>
          <p class="font-medium">{{ item.userAgentLabel }}</p>
          <p class="text-sm text-muted-foreground">{{ item.current ? 'This device' : item.lastSeenAt }}</p>
        </div>
        <Button v-if="!item.current" variant="outline" size="sm" type="button" @click="revoke(item.id)">Revoke</Button>
      </li>
    </ul>
  </AccountLayout>
</template>
