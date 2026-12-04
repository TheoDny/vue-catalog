<script setup lang="ts">
import { getMeSessions, revokeSession } from '@/api/account'
import { Button } from '@/components/ui/button'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import {
    canRevokeSession,
    isCurrentSessionError,
    staffSessionDateTime,
    staffSessionTitle,
} from '@/lib/staff/profile/staffProfile'
import { toastFailure, toastSuccess } from '@/lib/toasts'

withDefaults(
  defineProps<{
    layout?: 'cards' | 'table'
  }>(),
  { layout: 'cards' },
)

const sessions = useReactiveQuery({ queryKey: ['me-sessions'], queryFn: getMeSessions })
const errorMessage = defineModel<string>('error', { default: '' })

async function revoke(id: string): Promise<void> {
  try {
    await revokeSession(id)
    toastSuccess('session-revoked')
    await sessions.refetch()
  } catch (error) {
    if (isCurrentSessionError(error)) {
      errorMessage.value = 'Use Log out to end this session.'
      toastFailure(error, errorMessage.value)
      return
    }
    toastFailure(error, 'Unable to revoke session.')
  }
}
</script>

<template>
  <div v-if="layout === 'table'">
    <div class="grid grid-cols-12 gap-3 text-xs font-bold text-muted-foreground">
      <span class="col-span-6">DEVICE / BROWSER / OS</span>
      <span class="col-span-2 whitespace-nowrap">IP ADDRESS</span>
      <span class="col-span-4 whitespace-nowrap">STARTED / LAST SEEN</span>
    </div>
    <div
      v-for="item in sessions.data?.items ?? []"
      :key="item.id"
      class="grid grid-cols-12 items-start gap-3 border-t py-3"
    >
      <div class="col-span-6 min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <p class="text-sm font-bold">{{ staffSessionTitle(item) }}</p>
          <span
            v-if="item.current"
            class="inline-flex h-5 items-center rounded-full bg-soft px-2 text-[10px] font-bold text-primary"
          >
            CURRENT
          </span>
        </div>
        <p class="text-xs text-muted-foreground">
          UA: {{ item.userAgentLabel }} · {{ item.acceptLanguage }} · {{ item.timeZone }}
        </p>
      </div>
      <p class="col-span-2 text-xs">{{ item.ipAddress }}</p>
      <div class="col-span-4 flex items-start justify-between gap-3">
        <div>
          <p class="whitespace-nowrap text-xs">{{ staffSessionDateTime(item.startedAt) }}</p>
          <p class="whitespace-nowrap text-xs text-muted-foreground">
            {{ item.current ? 'Last seen now' : `Last seen ${staffSessionDateTime(item.lastSeenAt)}` }}
          </p>
        </div>
        <Button
          v-if="canRevokeSession(item)"
          variant="ghost"
          class="text-xs font-bold text-destructive hover:bg-destructive/10 hover:text-destructive"
          type="button"
          @click="revoke(item.id)"
        >
          Revoke
        </Button>
      </div>
    </div>
  </div>
  <template v-else>
    <article
      v-for="item in sessions.data?.items ?? []"
      :key="item.id"
      class="flex min-h-35.5 gap-5 rounded-2xl border bg-card px-8 py-6 shadow-sm"
    >
      <div class="size-13.5 shrink-0 rounded-xl bg-soft" />
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-3">
          <h3 class="text-lg font-bold">{{ staffSessionTitle(item) }}</h3>
          <span v-if="item.current" class="inline-flex h-6.5 items-center rounded-full bg-soft px-3 text-xs font-bold text-primary">
            CURRENT
          </span>
        </div>
        <div class="mt-3 flex flex-wrap gap-8 text-xs">
          <p>
            <span class="font-bold uppercase text-muted-foreground">Started at</span>
            <span class="ml-2 text-sm">{{ staffSessionDateTime(item.startedAt) }}</span>
          </p>
          <p>
            <span class="font-bold uppercase text-muted-foreground">Last seen</span>
            <span class="ml-2 text-sm">{{ item.current ? 'Now' : staffSessionDateTime(item.lastSeenAt) }}</span>
          </p>
          <p>
            <span class="font-bold uppercase text-muted-foreground">IP address</span>
            <span class="ml-2 text-sm">{{ item.ipAddress }}</span>
          </p>
        </div>
        <div class="mt-3 flex justify-between text-xs text-muted-foreground">
          <p>UA: {{ item.userAgentLabel }} · {{ item.acceptLanguage }} · {{ item.timeZone }}</p>
          <p v-if="item.current">End it from Log out</p>
        </div>
      </div>
      <Button
        v-if="canRevokeSession(item)"
        variant="outline"
        class="h-10.5 w-24 shrink-0 self-center font-bold text-destructive"
        type="button"
        @click="revoke(item.id)"
      >
        Revoke
      </Button>
    </article>
  </template>
</template>
