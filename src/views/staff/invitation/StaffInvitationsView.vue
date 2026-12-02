<script setup lang="ts">
import { getStaffInvitations, staffMutate } from '@/api/staff'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { ConfirmActionDialog, EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffRows, staffStr } from '@/lib/staff/_shared/staffRecord'
import { toggleExclusiveValue } from '@/lib/staff/_shared/toggleFilterValues'
import {
    canResendInvitation,
    filterInvitations,
    invitationAcceptedCopy,
    invitationAvatarTone,
    invitationCounts,
    invitationDisplayStatus,
    invitationEmailInitials,
    invitationExpiredList,
    invitationExpiredStamp,
    invitationExpiresCopy,
    invitationExpiryKicker,
    invitationInvitedCopy,
    invitationInviterName,
    invitationIsUrgent,
    invitationLastSentCopy,
    invitationListCopy,
    invitationPolicyNote,
    invitationRecentlyAccepted,
    inviteCreateError,
    type InvitationTab,
} from '@/lib/staff/invitation/staffInvitations'
import { invitationRoles } from '@/lib/staff/role/staffRoleToggle'
import { toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { RiAddLine, RiCheckLine, RiSearchLine } from '@remixicon/vue'
import { computed, ref } from 'vue'

const session = useSessionStore()
const query = useReactiveQuery({ queryKey: ['staff-invitations'], queryFn: getStaffInvitations })
const email = ref('')
const role = ref<'EMPLOYEE' | 'MANAGER'>('EMPLOYEE')
const createError = ref<string | null>(null)
const createOpen = ref(false)
const resendId = ref<string | null>(null)
const tab = ref<InvitationTab>('pending')
const search = ref('')
const roles = computed(() => invitationRoles(session.me?.role ?? 'EMPLOYEE'))

const rows = computed(() => staffRows(query.data?.items))
const counts = computed(() => invitationCounts(rows.value))
const filtered = computed(() => filterInvitations(rows.value, tab.value, search.value))
const expiredWatch = computed(() => invitationExpiredList(rows.value))
const recentlyAccepted = computed(() => invitationRecentlyAccepted(rows.value))
const listCopy = computed(() => invitationListCopy(tab.value))
const policy = computed(() => invitationPolicyNote(session.me?.role ?? 'EMPLOYEE'))
function setInvitationTab(next: InvitationTab): void {
  tab.value = next === 'all' ? 'all' : toggleExclusiveValue(tab.value, next, 'all')
}

const kpis = computed(() => {
  const { pending, expired, accepted, total } = counts.value
  return [
    {
      label: 'PENDING',
      value: pending,
      hint: 'awaiting response',
      dotClass: 'bg-[#f5c96d]',
      bgClass: 'bg-[#f5c96d]/10',
      active: tab.value === 'pending',
      onClick: () => setInvitationTab('pending'),
    },
    {
      label: 'EXPIRED',
      value: expired,
      hint: 'needs a new link',
      dotClass: 'bg-destructive',
      bgClass: 'bg-destructive/10',
      active: tab.value === 'expired',
      onClick: () => setInvitationTab('expired'),
    },
    {
      label: 'ACCEPTED',
      value: accepted,
      hint: 'joined the team',
      dotClass: 'bg-primary',
      bgClass: 'bg-primary/10',
      active: tab.value === 'accepted',
      onClick: () => setInvitationTab('accepted'),
    },
    {
      label: 'TOTAL INVITATIONS',
      value: total,
      hint: 'across all statuses',
      dotClass: 'bg-[#7c3aed]',
      bgClass: 'bg-[#7c3aed]/10',
      active: tab.value === 'all',
      onClick: () => setInvitationTab('all'),
    },
  ]
})
const tabs = computed(() => [
  { id: 'pending' as const, label: `Pending  -  ${counts.value.pending}` },
  { id: 'expired' as const, label: `Expired  -  ${counts.value.expired}` },
  { id: 'accepted' as const, label: `Accepted  -  ${counts.value.accepted}` },
  { id: 'all' as const, label: `All  -  ${counts.value.total}` },
])

function inviterName(item: (typeof rows.value)[number]): string {
  return invitationInviterName(item, session.me)
}

function openCreate(): void {
  createError.value = null
  email.value = ''
  role.value = 'EMPLOYEE'
  createOpen.value = true
}

async function invite(): Promise<void> {
  createError.value = null
  try {
    await staffMutate('/staff/invitations', 'POST', { email: email.value, role: role.value })
    toastSuccess('saved')
    email.value = ''
    createOpen.value = false
    await query.refetch()
  } catch (cause) {
    createError.value = inviteCreateError(cause)
  }
}

async function resend(): Promise<void> {
  if (!resendId.value) return
  await staffMutate(`/staff/invitations/${resendId.value}/resend`, 'POST')
  toastSuccess('saved')
  resendId.value = null
  await query.refetch()
}
</script>

<template>
  <StaffResourceView title="Staff invitations" subtitle="Track Employee invitations, follow up before expiry, and keep access links secure." :loading="query.isPending">
    <template #actions>
      <Button class="h-11 w-50.5 rounded-[9px] text-sm font-bold" type="button" @click="openCreate">
        <RiAddLine class="size-5" />
        New invitation
      </Button>
    </template>

    <StaffKpiGrid :items="kpis" />
    <p class="mt-3 text-xs text-muted-foreground">{{ policy }}</p>

    <div class="mt-5 flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2">
      <button
        v-for="item in tabs"
        :key="item.id"
        class="h-9 min-w-30.5 rounded px-4 text-sm"
        :class="tab === item.id ? 'bg-[#e9e9f5] font-bold text-[#393b61]' : 'font-medium text-muted-foreground'"
        type="button"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
      <div class="ml-auto flex h-9 w-63.5 items-center gap-2 rounded border bg-[#f8f8fa] px-3 text-xs text-muted-foreground">
        <RiSearchLine class="size-3 shrink-0" />
        <Input v-model="search" class="h-7 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0" placeholder="Search by email" />
      </div>
    </div>

    <EmptyState
      v-if="!rows.length"
      class="mt-5"
      :title="emptyCopy.invitations.title"
      :description="emptyCopy.invitations.description"
    >
      <template #action>
        <Button class="font-bold" type="button" @click="openCreate">+ New invitation</Button>
      </template>
    </EmptyState>

    <div v-else class="mt-5 flex flex-col gap-6 lg:flex-row">
      <section class="min-w-0 flex-1 rounded-xl border bg-card p-5">
        <h2 class="text-lg font-bold">{{ listCopy.title }}</h2>
        <p class="mt-1 text-xs text-muted-foreground">{{ listCopy.subtitle }}</p>
        <p v-if="!filtered.length" class="mt-8 text-sm text-muted-foreground">
          {{ emptyCopy.invitationsFilter.description }}
        </p>
        <article
          v-for="item in filtered"
          :key="String(item.id)"
          class="mt-3 flex justify-between gap-4 rounded-[11px] border px-4 py-4"
          :class="{
            'border-[#efcf7b] bg-[#fffbf1]': invitationIsUrgent(item),
            'border-[#e8b9b4] bg-[#fdece9]': invitationDisplayStatus(item) === 'EXPIRED',
            'bg-card': invitationDisplayStatus(item) !== 'EXPIRED' && !invitationIsUrgent(item),
          }"
        >
          <div class="flex min-w-0 gap-3">
            <span
              v-if="invitationDisplayStatus(item) === 'ACCEPTED'"
              class="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-[#ddf1e9] text-xs font-bold text-primary"
            >
              <RiCheckLine class="size-4" />
            </span>
            <span
              v-else
              class="flex size-8.5 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
              :class="[invitationAvatarTone(staffStr(item, 'email')).bg, invitationAvatarTone(staffStr(item, 'email')).text]"
            >
              {{ invitationEmailInitials(staffStr(item, 'email')) }}
            </span>
            <div class="min-w-0">
              <p class="text-[15px] font-bold">{{ staffStr(item, 'email', 'Invitation') }}</p>
              <p class="mt-2 flex flex-wrap items-center gap-2">
                <span class="inline-flex h-5.5 w-18.5 items-center justify-center rounded-full bg-[#e9e9f5] text-[10px] font-bold text-[#393b61]">
                  {{ staffStr(item, 'role') }}
                </span>
                <span
                  v-if="invitationDisplayStatus(item) !== 'ACCEPTED'"
                  class="text-xs font-bold"
                  :class="{
                    'text-destructive': invitationDisplayStatus(item) === 'EXPIRED',
                    'text-[#7a5a10]': invitationIsUrgent(item),
                    'text-primary': invitationDisplayStatus(item) === 'PENDING' && !invitationIsUrgent(item),
                  }"
                >
                  {{ invitationDisplayStatus(item) === 'EXPIRED' ? invitationExpiredStamp(item) : invitationExpiryKicker(item) }}
                </span>
              </p>
              <p class="mt-3 text-xs text-muted-foreground">
                {{
                  invitationDisplayStatus(item) === 'ACCEPTED'
                    ? invitationAcceptedCopy(item)
                    : invitationIsUrgent(item)
                      ? invitationInvitedCopy(item, inviterName(item))
                      : `${invitationInvitedCopy(item, inviterName(item))}  -  ${invitationExpiresCopy(item)}`
                }}
              </p>
              <p v-if="invitationIsUrgent(item)" class="mt-1 text-xs font-medium">{{ invitationExpiresCopy(item) }}</p>
            </div>
          </div>
          <div v-if="canResendInvitation(item)" class="shrink-0 text-right">
            <Button
              class="h-9 min-w-33 px-3 font-bold"
              :class="invitationIsUrgent(item) || invitationDisplayStatus(item) === 'EXPIRED'
                ? 'bg-[#393b61] text-white hover:bg-[#393b61]/90'
                : 'border border-[#9b9dbb] bg-white text-xs text-[#393b61] hover:bg-[#e9e9f5]'"
              :variant="invitationIsUrgent(item) || invitationDisplayStatus(item) === 'EXPIRED' ? 'default' : 'outline'"
              size="sm"
              type="button"
              @click="resendId = staffStr(item, 'id')"
            >
              {{ invitationDisplayStatus(item) === 'EXPIRED' ? 'Create a fresh link' : 'Resend link' }}
            </Button>
            <p
              class="mt-3 text-[10px]"
              :class="invitationIsUrgent(item) ? 'text-[#765a24]' : 'text-muted-foreground'"
            >
              {{ invitationDisplayStatus(item) === 'EXPIRED' ? 'Old link is invalid' : invitationIsUrgent(item) ? 'Resending invalidates the old link.' : invitationLastSentCopy(item) }}
            </p>
          </div>
        </article>
      </section>

      <section class="w-full shrink-0 rounded-xl border bg-card p-5 lg:w-80">
        <h2 class="text-lg font-bold">Expiry watch</h2>
        <p class="mt-1 text-xs text-muted-foreground">Act on links that need attention.</p>
        <article
          v-for="item in expiredWatch"
          :key="`watch-${item.id}`"
          class="mt-4 rounded-[11px] border border-[#e8b9b4] bg-[#fdece9] p-4"
        >
          <p class="text-xs font-bold tracking-wide text-destructive">{{ invitationExpiredStamp(item) }}</p>
          <p class="mt-2 text-[15px] font-bold">{{ staffStr(item, 'email') }}</p>
          <p class="mt-1 text-xs text-muted-foreground">
            {{ staffStr(item, 'role') }}{{ inviterName(item) ? `  -  invited by ${inviterName(item)}` : '' }}
          </p>
          <div class="mt-3 flex items-center justify-between gap-2">
            <Button
              class="h-6.5 rounded-md bg-destructive px-3 text-xs font-bold text-white hover:bg-destructive/90"
              size="sm"
              type="button"
              @click="resendId = staffStr(item, 'id')"
            >
              Create a fresh link
            </Button>
            <span class="text-[10px] font-bold text-destructive">Old link is invalid</span>
          </div>
        </article>
        <p v-if="!expiredWatch.length" class="mt-4 text-xs text-muted-foreground">No expired links right now.</p>
        <p class="mt-5 text-xs font-bold tracking-wide text-muted-foreground">HOW RESEND WORKS</p>
        <p class="mt-3 flex items-center gap-2 text-xs">
          <span class="flex size-4 items-center justify-center rounded-full bg-[#e9e9f5] text-[10px] font-bold text-[#393b61]">1</span>
          A new secure link is emailed.
        </p>
        <p class="mt-3 flex items-center gap-2 text-xs">
          <span class="flex size-4 items-center justify-center rounded-full bg-[#e9e9f5] text-[10px] font-bold text-[#393b61]">2</span>
          The previous link stops working.
        </p>
        <p class="mt-3 flex items-center gap-2 text-xs">
          <span class="flex size-4 items-center justify-center rounded-full bg-[#e9e9f5] text-[10px] font-bold text-[#393b61]">3</span>
          The 7-day expiry restarts.
        </p>
        <div v-if="recentlyAccepted.length" class="mt-5 border-t pt-5">
          <p class="text-xs font-bold tracking-wide text-muted-foreground">RECENTLY ACCEPTED</p>
          <div v-for="item in recentlyAccepted" :key="`acc-${item.id}`" class="mt-3 flex gap-2">
            <span class="flex size-6.5 shrink-0 items-center justify-center rounded-full bg-[#ddf1e9] text-xs font-bold text-primary">
              <RiCheckLine class="size-3.5" />
            </span>
            <div>
              <p class="text-xs font-bold">{{ staffStr(item, 'email') }}</p>
              <p class="text-xs text-muted-foreground">{{ invitationAcceptedCopy(item) }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <Dialog v-model:open="createOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-lg font-bold">New invitation</DialogTitle>
          <DialogDescription>
            The invitee sets password, names, and optional photo. Guest-order emails are allowed.
          </DialogDescription>
        </DialogHeader>
        <form class="grid gap-3" @submit.prevent="invite">
          <p v-if="createError" class="text-sm text-destructive">{{ createError }}</p>
          <div>
            <Label for="invite-email">Email</Label>
            <Input id="invite-email" v-model="email" class="mt-1 h-10" type="email" required placeholder="staff@example.com" />
          </div>
          <div v-if="roles.length > 1">
            <Label for="invite-role">Role</Label>
            <Select v-model="role">
              <SelectTrigger id="invite-role" class="mt-1 h-10 w-full rounded-md">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  <SelectItem v-for="item in roles" :key="item" :value="item">{{ item }}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter class="mt-2">
            <Button variant="outline" type="button" @click="createOpen = false">Cancel</Button>
            <Button class="font-bold" type="submit">Send invitation</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <ConfirmActionDialog
      :open="!!resendId"
      title="Resend invitation"
      current-state="pending link"
      resulting-state="new 7-day link"
      :email-will-be-sent="true"
      :stock-will-change="false"
      :irreversible="true"
      @update:open="(v) => { if (!v) resendId = null }"
      @confirm="resend"
    />
  </StaffResourceView>
</template>
