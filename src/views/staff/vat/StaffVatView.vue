<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffVatRates, staffMutate } from '@/api/staff'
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
import { staffNum, staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { toggleExclusiveValue } from '@/lib/staff/_shared/toggleFilterValues'
import {
    filterVatRates,
    formatVatPercent,
    vatCircleClass,
    vatCounts,
    vatDescription,
    vatIsActive,
    vatIsInUse,
    vatPercentage,
    vatRowClass,
    vatRulesHint,
    vatRulesLabel,
    vatUsagePrimary,
    vatUsageSecondary,
    type VatSort,
    type VatStatusFilter,
    type VatUsageFilter,
} from '@/lib/staff/vat/staffVat'
import { toastSuccess } from '@/lib/toasts'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { RiSearchLine } from '@remixicon/vue'
import { computed, ref } from 'vue'

const query = useReactiveQuery({ queryKey: ['vat-rates'], queryFn: getStaffVatRates })
const name = ref('')
const percentage = ref(20)
const error = ref<string | null>(null)
const createOpen = ref(false)
const renameTarget = ref<StaffRow | null>(null)
const percentTarget = ref<StaffRow | null>(null)
const deleteTarget = ref<StaffRow | null>(null)
const search = ref('')
const status = ref<VatStatusFilter>('all')
const usage = ref<VatUsageFilter>('all')
const sort = ref<VatSort>('percentage')

const rows = computed(() => staffRows(query.data?.items))
const counts = computed(() => vatCounts(rows.value))
const filtered = computed(() =>
  filterVatRates(rows.value, {
    q: search.value,
    status: status.value,
    usage: usage.value,
    sort: sort.value,
  }),
)
const kpis = computed(() => {
  const { total, active, inactive, protected: locked } = counts.value
  return [
    { 
      label: 'TOTAL RATES', 
      value: total, hint: 'configured', 
      dotClass: 'bg-primary', 
      bgClass: 'bg-primary/10' 
    },
    { 
      label: 'ACTIVE', 
      value: active, 
      hint: 'assignable', 
      dotClass: 'bg-[#64748b]', 
      bgClass: 'bg-[#64748b]/10',
      active: status.value === 'active',
      onClick: () => {
        status.value = toggleExclusiveValue(status.value, 'active', 'all')
      },
    },
    { 
      label: 'INACTIVE', 
      value: inactive, 
      hint: 'kept on products',
      dotClass: 'bg-[#d97706]',
      bgClass: 'bg-[#d97706]/10',
      active: status.value === 'inactive',
      onClick: () => {
        status.value = toggleExclusiveValue(status.value, 'inactive', 'all')
      },
    },
    { 
      label: 'PROTECTED',
      value: locked,
      hint: 'in use · % locked',
      dotClass: 'bg-[#b42318]',
      bgClass: 'bg-[#b42318]/10',
      active: usage.value === 'in-use',
      onClick: () => {
        usage.value = toggleExclusiveValue(usage.value, 'in-use', 'all')
      },
    },
  ]
})

function circleClass(row: StaffRow): string {
  const activeIndex = filtered.value.filter((item) => vatIsActive(item)).findIndex((item) => item === row)
  return vatCircleClass(row, Math.max(activeIndex, 0))
}

function clearFilters(): void {
  search.value = ''
  status.value = 'all'
  usage.value = 'all'
  sort.value = 'percentage'
}

function openCreate(): void {
  error.value = null
  name.value = ''
  percentage.value = 20
  createOpen.value = true
}

function openRename(row: StaffRow): void {
  error.value = null
  name.value = staffStr(row, 'name', '')
  renameTarget.value = row
}

function openPercent(row: StaffRow): void {
  error.value = null
  percentage.value = vatPercentage(row)
  percentTarget.value = row
}

async function create(): Promise<void> {
  error.value = null
  try {
    await staffMutate('/staff/vat-rates', 'POST', { name: name.value.trim(), percentage: percentage.value })
    toastSuccess('saved')
    createOpen.value = false
    await query.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to create VAT rate.'
  }
}

async function rename(): Promise<void> {
  const row = renameTarget.value
  if (!row) return
  error.value = null
  try {
    await staffMutate(`/staff/vat-rates/${staffStr(row, 'id')}`, 'PATCH', {
      name: name.value.trim(),
      version: staffNum(row, 'version') || 1,
    })
    toastSuccess('saved')
    renameTarget.value = null
    await query.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to rename VAT rate.'
  }
}

async function editPercentage(): Promise<void> {
  const row = percentTarget.value
  if (!row) return
  error.value = null
  try {
    await staffMutate(`/staff/vat-rates/${staffStr(row, 'id')}`, 'PATCH', {
      percentage: percentage.value,
      version: staffNum(row, 'version') || 1,
    })
    toastSuccess('saved')
    percentTarget.value = null
    await query.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to change VAT percentage.'
  }
}

async function setActive(row: StaffRow, active: boolean): Promise<void> {
  await staffMutate(`/staff/vat-rates/${staffStr(row, 'id')}/${active ? 'activate' : 'deactivate'}`, 'POST')
  toastSuccess('saved')
  await query.refetch()
}

async function remove(): Promise<void> {
  const row = deleteTarget.value
  if (!row) return
  if (vatIsInUse(row)) {
    error.value = 'This rate is in use and cannot be deleted.'
    deleteTarget.value = null
    return
  }
  try {
    await staffMutate(`/staff/vat-rates/${staffStr(row, 'id')}`, 'DELETE')
    toastSuccess('saved')
    deleteTarget.value = null
    await query.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to delete VAT rate.'
    deleteTarget.value = null
  }
}
</script>

<template>
  <StaffResourceView
    title="VAT rates"
    subtitle="Manage the tax rates available across your product catalog."
    :loading="query.isPending"
  >
    <template #actions>
      <Button class="h-10.5 w-45.5 rounded-md text-sm font-bold" type="button" @click="openCreate">
        +  Create VAT rate
      </Button>
    </template>

    <StaffKpiGrid :items="kpis" />

    <article class="mt-4 flex items-center gap-3 rounded-md border border-[#f2d49b] bg-[#fff9ed] px-4 py-3.75">
      <span class="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-[#d97706] text-sm font-bold text-white">i</span>
      <div>
        <p class="text-xs font-bold text-[#6b3b00]">Rates in use are protected</p>
        <p class="mt-1 text-xs text-[#805312]">
          Once used by a product or sale-order line, a rate cannot be deleted or have its percentage changed. Deactivation keeps existing product assignments.
        </p>
      </div>
    </article>

    <div class="mt-4 flex flex-wrap items-center gap-4">
      <div class="flex h-10.5 min-w-60 flex-1 items-center gap-2 rounded border border-[#b8c3be] bg-card px-4 text-sm text-muted-foreground">
        <RiSearchLine class="size-3 shrink-0" />
        <Input
          v-model="search"
          class="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
          placeholder="Search rate name or percentage"
        />
      </div>
      <Select v-model="status">
        <SelectTrigger class="h-10.5 w-44.5 min-w-44.5 shrink-0 rounded border border-[#b8c3be] bg-card px-4 text-xs">
          <SelectValue placeholder="Status: All" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem value="all">Status: All</SelectItem>
            <SelectItem value="active">Status: Active</SelectItem>
            <SelectItem value="inactive">Status: Inactive</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select v-model="usage">
        <SelectTrigger class="h-10.5 w-49.5 min-w-49.5 shrink-0 rounded border border-[#b8c3be] bg-card px-4 text-xs">
          <SelectValue placeholder="Usage: All rates" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem value="all">Usage: All rates</SelectItem>
            <SelectItem value="in-use">Usage: In use</SelectItem>
            <SelectItem value="unused">Usage: Not in use</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select v-model="sort">
        <SelectTrigger class="h-10.5 w-42.5 min-w-42.5 shrink-0 rounded border border-[#b8c3be] bg-card px-4 text-xs">
          <SelectValue placeholder="Sort: Percentage" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem value="percentage">Sort: Percentage</SelectItem>
            <SelectItem value="name">Sort: Name</SelectItem>
            <SelectItem value="usage">Sort: Usage</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <button class="shrink-0 text-xs font-bold text-primary" type="button" @click="clearFilters">Clear</button>
    </div>

    <p v-if="error && !createOpen && !renameTarget && !percentTarget" class="mt-3 text-sm text-destructive">{{ error }}</p>

    <EmptyState
      v-if="!rows.length"
      class="mt-4"
      :title="emptyCopy.vatRates.title"
      :description="emptyCopy.vatRates.description"
    >
      <template #action>
        <Button class="font-bold" type="button" @click="openCreate">+ Create VAT rate</Button>
      </template>
    </EmptyState>

    <EmptyState
      v-else-if="!filtered.length"
      class="mt-4"
      :title="emptyCopy.vatRatesFilter.title"
      :description="emptyCopy.vatRatesFilter.description"
    />

    <section v-else class="mt-4 rounded-lg border bg-card px-3 pt-4 pb-4">
      <div class="flex items-center justify-between px-3">
        <h2 class="text-xs font-bold">VAT rate directory</h2>
        <span class="text-xs text-muted-foreground">{{ filtered.length }} matching rate{{ filtered.length === 1 ? '' : 's' }}</span>
      </div>
      <div class="mt-3 hidden grid-cols-[minmax(0,2fr)_--spacing(22)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.15fr)] border-t px-3 pt-3 text-[10px] font-bold text-muted-foreground md:grid">
        <span>RATE</span>
        <span>STATUS</span>
        <span>CURRENT USAGE</span>
        <span>RULES</span>
        <span class="text-right">ACTIONS</span>
      </div>

      <article
        v-for="(item, index) in filtered"
        :key="staffStr(item, 'id')"
        class="mt-2 grid min-h-25.5 grid-cols-1 items-center gap-3 rounded-[9px] border px-3 py-3 md:grid-cols-[minmax(0,2fr)_--spacing(22)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.15fr)] md:gap-0"
        :class="vatRowClass(item, index)"
      >
        <div class="flex items-center gap-3">
          <span
            class="flex size-14 shrink-0 items-center justify-center rounded-full text-base font-bold"
            :class="circleClass(item)"
          >
            {{ formatVatPercent(vatPercentage(item)) }}
          </span>
          <div>
            <p class="text-sm font-bold">{{ staffStr(item, 'name') }}</p>
            <p class="mt-1 text-xs text-muted-foreground">{{ vatDescription(item) }}</p>
          </div>
        </div>
        <div>
          <span
            class="inline-flex h-6 items-center justify-center rounded-full text-[10px] font-bold"
            :class="vatIsActive(item) ? 'w-17  text-[#047857]' : 'w-19.5 bg-[#ecefed] text-muted-foreground'"
          >
            {{ vatIsActive(item) ? 'ACTIVE' : 'INACTIVE' }}
          </span>
        </div>
        <div>
          <p class="text-xs font-bold">{{ vatUsagePrimary(item) }}</p>
          <p class="mt-1 text-xs text-muted-foreground">{{ vatUsageSecondary(item) }}</p>
        </div>
        <div>
          <span
            class="inline-flex h-5.5 items-center justify-center rounded-full px-3 text-[10px] font-bold"
            :class="vatIsInUse(item) ? 'bg-[#fef0c7] text-[#d97706]' : 'bg-[#d9eee6] text-primary'"
          >
            {{ vatRulesLabel(item) }}
          </span>
          <p class="mt-2 text-[10px] text-muted-foreground">{{ vatRulesHint(item) }}</p>
        </div>
        <div class="flex flex-col items-end justify-center gap-1">
          <template v-if="vatIsInUse(item)">
            <div class="flex items-center gap-4">
              <button class="text-xs font-bold text-primary" type="button" @click="openRename(item)">Rename</button>
              <Button
                v-if="vatIsActive(item)"
                class="h-8 w-22 rounded-[7px] border-primary text-xs font-bold text-primary"
                size="sm"
                type="button"
                variant="outline"
                @click="setActive(item, false)"
              >
                Deactivate
              </Button>
              <Button
                v-else
                class="h-8 w-19 rounded-[7px] text-xs font-bold"
                size="sm"
                type="button"
                @click="setActive(item, true)"
              >
                Activate
              </Button>
            </div>
          </template>
          <template v-else>
            <p class="m-0 text-xs font-bold text-primary">
              <button type="button" @click="openRename(item)">Rename</button>
              &nbsp;
              <button type="button" @click="openPercent(item)">Edit %</button>
              &nbsp;
              <button type="button" @click="setActive(item, !vatIsActive(item))">
                {{ vatIsActive(item) ? 'Deactivate' : 'Activate' }}
              </button>
            </p>
            <button class="text-[10px] font-bold text-destructive" type="button" @click="deleteTarget = item">Delete</button>
          </template>
        </div>
      </article>
    </section>

    <Dialog v-model:open="createOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-lg font-bold">Create VAT rate</DialogTitle>
          <DialogDescription>Name is unique. Percentage is locked once a product or order line uses the rate.</DialogDescription>
        </DialogHeader>
        <form class="grid gap-3" @submit.prevent="create">
          <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
          <div>
            <Label for="vat-name">Name</Label>
            <Input id="vat-name" v-model="name" class="mt-1 h-10" maxlength="40" required placeholder="Standard" />
          </div>
          <div>
            <Label for="vat-percent">Percentage</Label>
            <Input id="vat-percent" v-model.number="percentage" class="mt-1 h-10" type="number" min="0" max="100" step="0.01" required />
          </div>
          <DialogFooter class="mt-2">
            <Button variant="outline" type="button" @click="createOpen = false">Cancel</Button>
            <Button class="font-bold" type="submit">Create rate</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <Dialog :open="!!renameTarget" @update:open="(open: boolean) => { if (!open) renameTarget = null }">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-lg font-bold">Rename VAT rate</DialogTitle>
          <DialogDescription>The percentage stays the same. Names must stay unique.</DialogDescription>
        </DialogHeader>
        <form class="grid gap-3" @submit.prevent="rename">
          <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
          <div>
            <Label for="vat-rename">Name</Label>
            <Input id="vat-rename" v-model="name" class="mt-1 h-10" maxlength="40" required />
          </div>
          <DialogFooter class="mt-2">
            <Button variant="outline" type="button" @click="renameTarget = null">Cancel</Button>
            <Button class="font-bold" type="submit">Save name</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <Dialog :open="!!percentTarget" @update:open="(open: boolean) => { if (!open) percentTarget = null }">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-lg font-bold">Edit percentage</DialogTitle>
          <DialogDescription>Only unused rates can change percentage.</DialogDescription>
        </DialogHeader>
        <form class="grid gap-3" @submit.prevent="editPercentage">
          <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
          <div>
            <Label for="vat-edit-percent">Percentage</Label>
            <Input id="vat-edit-percent" v-model.number="percentage" class="mt-1 h-10" type="number" min="0" max="100" step="0.01" required />
          </div>
          <DialogFooter class="mt-2">
            <Button variant="outline" type="button" @click="percentTarget = null">Cancel</Button>
            <Button class="font-bold" type="submit">Save percentage</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <ConfirmActionDialog
      :open="!!deleteTarget"
      title="Delete VAT rate"
      :current-state="deleteTarget ? staffStr(deleteTarget, 'name') : 'rate'"
      resulting-state="permanently removed"
      :email-will-be-sent="false"
      :stock-will-change="false"
      :irreversible="true"
      :erase-permanently="true"
      confirm-label="Delete"
      @update:open="(open: boolean) => { if (!open) deleteTarget = null }"
      @confirm="remove"
    />
  </StaffResourceView>
</template>
