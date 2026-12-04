<script setup lang="ts">
import { getStaffAccounts, staffMutate } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDebouncedSearch } from '@/composables/useDebouncedSearch'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffNum, staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
    defaultStaffAccount,
    filterStaffAccounts,
    isStaffRoleDowngrade,
    isStaffRoleLocked,
    isStaffRolePromotion,
    staffAccountAvatarClass,
    staffAccountInitials,
    staffAccountName,
    staffRoleBadgeClass,
    staffRoleDowngradeCopy,
    staffRoleKpis,
    staffRoleTitle,
    staffRoleUnderstandCopy,
    type StaffToggleRole,
} from '@/lib/staff/role/staffRoles'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { RiSearchLine } from '@remixicon/vue'
import { computed, ref, watch } from 'vue'

const session = useSessionStore()
const query = useReactiveQuery({ queryKey: ['staff-accounts'], queryFn: getStaffAccounts })
const { search, debouncedSearch, isSearching } = useDebouncedSearch()
const selectedId = ref('')
const draftRole = ref<StaffToggleRole>('EMPLOYEE')
const acknowledged = ref(false)

const actorId = computed(() => session.me?.id ?? '')
const rows = computed(() => staffRows(query.data?.items))
const filtered = computed(() => filterStaffAccounts(rows.value, debouncedSearch.value))
const kpis = computed(() => staffRoleKpis(rows.value))
const selected = computed(
  () => filtered.value.find((row) => staffStr(row, 'id') === selectedId.value) ?? defaultStaffAccount(filtered.value, actorId.value),
)
const currentRole = computed(() => staffStr(selected.value, 'role'))
const locked = computed(() => !selected.value || isStaffRoleLocked(actorId.value, selected.value))
const dirty = computed(() => draftRole.value !== currentRole.value.toUpperCase())
const downgrade = computed(() => isStaffRoleDowngrade(currentRole.value, draftRole.value))
const promotion = computed(() => isStaffRolePromotion(currentRole.value, draftRole.value))
const canSubmit = computed(() => !locked.value && dirty.value && (!downgrade.value || acknowledged.value))

watch(
  filtered,
  (list) => {
    if (!list.length) {
      selectedId.value = ''
      return
    }
    if (!list.some((row) => staffStr(row, 'id') === selectedId.value)) {
      selectedId.value = staffStr(defaultStaffAccount(list, actorId.value), 'id', '')
    }
  },
  { immediate: true },
)

watch(
  selected,
  (row) => {
    const role = staffStr(row, 'role').toUpperCase()
    draftRole.value = role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE'
    acknowledged.value = false
  },
)

function selectRow(row: StaffRow): void {
  selectedId.value = staffStr(row, 'id')
}

function cancelDraft(): void {
  const role = currentRole.value.toUpperCase()
  draftRole.value = role === 'MANAGER' ? 'MANAGER' : 'EMPLOYEE'
  acknowledged.value = false
}

async function applyRole(): Promise<void> {
  const row = selected.value
  if (!row || !canSubmit.value) return
  try {
    await staffMutate(`/staff/accounts/${staffStr(row, 'id')}/role`, 'PATCH', {
      role: draftRole.value,
      version: staffNum(row, 'version') || 1,
    })
    toastSuccess('role-changed')
    acknowledged.value = false
    await query.refetch()
  } catch (cause) {
    toastFailure(cause, 'Unable to update role.')
  }
}
</script>

<template>
  <StaffResourceView title="Staff roles" subtitle="Manage access for staff accounts only. Customers never appear here." :loading="query.isPending">
    <StaffKpiGrid :items="kpis" />

    <EmptyState
      v-if="!rows.length"
      class="mt-4"
      :title="emptyCopy.staffRoles.title"
      :description="emptyCopy.staffRoles.description"
    />

    <div v-else class="mt-4 grid gap-4 lg:grid-cols-5">
      <section class="rounded-xl border bg-card p-5 lg:col-span-2">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-bold tracking-wide">STAFF DIRECTORY</h2>
          <span class="text-xs text-muted-foreground">{{ filtered.length }} staff</span>
        </div>
        <div class="mt-3 flex h-10 items-center gap-2 rounded-md border bg-page px-3 text-xs text-muted-foreground">
          <SearchBusyIcon v-if="isSearching" class="size-3.5" />
          <RiSearchLine v-else class="size-3.5 shrink-0" />
          <Input
            v-model="search"
            class="h-8 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
            placeholder="Search name or email"
            :aria-busy="isSearching"
          />
        </div>

        <EmptyState
          v-if="!filtered.length"
          class="mt-4"
          :title="emptyCopy.staffRolesFilter.title"
          :description="emptyCopy.staffRolesFilter.description"
        />

        <article
          v-for="item in filtered"
          :key="staffStr(item, 'id')"
          class="mt-2 cursor-pointer rounded-md p-3"
          :class="{
            'bg-page': isStaffRoleLocked(actorId, item) && staffStr(item, 'id') !== staffStr(selected, 'id'),
            'border border-primary bg-[#e7f4ef]': staffStr(item, 'id') === staffStr(selected, 'id') && !isStaffRoleLocked(actorId, item),
            'border bg-page': staffStr(item, 'id') === staffStr(selected, 'id') && isStaffRoleLocked(actorId, item),
          }"
          @click="selectRow(item)"
        >
          <div class="flex items-start gap-3">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              :class="staffAccountAvatarClass(item)"
            >
              {{ staffAccountInitials(item) }}
            </span>
            <div class="min-w-0 grow">
              <p class="text-sm font-bold">
                {{ staffAccountName(item) }}
                <span v-if="staffStr(item, 'id') === actorId" class="text-[10px] font-normal text-muted-foreground">(you)</span>
              </p>
              <p class="text-xs text-muted-foreground">{{ staffStr(item, 'email') }}</p>
              <span
                class="mt-1 inline-flex h-5 items-center rounded-full px-2 text-[10px] font-bold"
                :class="staffRoleBadgeClass(staffStr(item, 'role'))"
              >
                {{ staffStr(item, 'role') }}
              </span>
            </div>
            <span
              v-if="isStaffRoleLocked(actorId, item)"
              class="inline-flex h-6 items-center rounded-full bg-muted px-2 text-[10px] text-muted-foreground"
            >
              Locked
            </span>
          </div>
        </article>
        <p class="mt-4 text-xs text-muted-foreground">Customer accounts are managed in the storefront.</p>
      </section>

      <section v-if="selected" class="rounded-xl border bg-card p-5 lg:col-span-3">
        <div class="flex items-start justify-between gap-3">
          <div class="flex gap-3">
            <span
              class="flex size-12 shrink-0 items-center justify-center rounded-full text-lg font-bold"
              :class="staffAccountAvatarClass(selected)"
            >
              {{ staffAccountInitials(selected) }}
            </span>
            <div>
              <p class="text-xl font-bold">{{ staffAccountName(selected) }}</p>
              <p class="text-xs text-muted-foreground">{{ staffStr(selected, 'email') }}</p>
            </div>
          </div>
        </div>

        <p class="mt-5 text-xs font-bold tracking-wide text-muted-foreground">ACCESS SUMMARY</p>
        <div class="mt-2 grid gap-3 sm:grid-cols-2">
          <div class="rounded-md bg-page p-3">
            <p class="text-xs text-muted-foreground">Current role</p>
            <p class="mt-2 text-lg font-bold">{{ staffRoleTitle(currentRole) }}</p>
          </div>
          <div class="rounded-md bg-page p-3">
            <p class="text-xs text-muted-foreground">Last active</p>
            <p class="mt-2 text-sm font-bold">—</p>
          </div>
        </div>

        <template v-if="!locked">
          <p class="mt-5 text-xs font-bold">Change role</p>
          <p class="mt-1 text-xs text-muted-foreground">
            Admin may change Employee ↔ Manager. Own Admin role stays locked. Nobody can be promoted to Admin.
          </p>
          <Select v-model="draftRole">
            <SelectTrigger class="mt-2 h-12 w-full rounded-md bg-card px-4 text-sm font-medium">
              <SelectValue placeholder="Employee" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectGroup>
                <SelectItem value="EMPLOYEE">Employee</SelectItem>
                <SelectItem value="MANAGER">Manager</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <p v-if="promotion" class="mt-2 text-[10px] text-muted-foreground">
            Selecting {{ staffAccountName(selected) }} (Employee) and choosing Manager confirms a promotion.
          </p>

          <div v-if="downgrade" class="mt-4 rounded-md border border-destructive/20 bg-[#fff5f3] p-4">
            <p class="text-xs font-bold text-destructive">Confirm role downgrade</p>
            <p class="mt-2 text-xs text-destructive">{{ staffRoleDowngradeCopy(selected) }}</p>
            <p class="mt-1 text-xs text-destructive">Existing sessions will refresh immediately after this change.</p>
            <label class="mt-3 flex items-center gap-2 text-xs text-destructive">
              <Checkbox :checked="acknowledged" @update:checked="acknowledged = Boolean($event)" />
              {{ staffRoleUnderstandCopy(selected) }}
            </label>
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <Button class="h-10 px-4 text-xs font-bold" variant="outline" type="button" @click="cancelDraft">Cancel</Button>
            <Button
              class="h-10 px-4 text-xs font-bold"
              :class="downgrade ? 'bg-[#b42318] text-white hover:bg-[#b42318]/90' : ''"
              :disabled="!canSubmit"
              type="button"
              @click="applyRole"
            >
              Change role
            </Button>
          </div>
        </template>
        <p v-else class="mt-5 text-xs text-muted-foreground">
          This role is locked. Admin cannot change their own role or another Admin.
        </p>
      </section>
    </div>
  </StaffResourceView>
</template>
