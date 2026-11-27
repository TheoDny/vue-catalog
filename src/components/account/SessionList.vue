<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getMeSessions, revokeSession } from '@/api/account'
import { Button } from '@/components/ui/button'
import { canRevokeSession, isCurrentSessionError } from '@/lib/staffProfile'
import { toastSuccess } from '@/lib/toasts'

const sessions = useQuery({ queryKey: ['me-sessions'], queryFn: getMeSessions })
const errorMessage = defineModel<string>('error', { default: '' })

async function revoke(id: string): Promise<void> {
  try {
    await revokeSession(id)
    toastSuccess('session-revoked')
    await sessions.refetch()
  } catch (error) {
    if (isCurrentSessionError(error)) {
      errorMessage.value = 'Use Log out to end this session.'
      return
    }
    throw error
  }
}
</script>

<template>
  <ul class="space-y-3">
    <li v-for="item in sessions.data?.items ?? []" :key="item.id" class="flex items-start justify-between gap-4 border-t py-3">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <p class="text-sm font-bold">{{ item.userAgentLabel }}</p>
          <span v-if="item.current" class="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">CURRENT</span>
        </div>
        <p class="text-[11px] text-muted-foreground">
          {{ [item.deviceType, item.browserName, item.operatingSystem, item.acceptLanguage, item.timeZone].filter(Boolean).join(' · ') }}
        </p>
      </div>
      <p class="w-28 shrink-0 text-xs">{{ item.ipAddress }}</p>
      <div class="w-40 shrink-0 text-xs">
        <p>{{ item.startedAt }}</p>
        <p class="text-[11px] text-muted-foreground">{{ item.current ? 'Last seen now' : item.lastSeenAt }}</p>
      </div>
      <Button v-if="canRevokeSession(item)" variant="ghost" size="sm" class="text-destructive" type="button" @click="revoke(item.id)">
        Revoke
      </Button>
    </li>
  </ul>
</template>
