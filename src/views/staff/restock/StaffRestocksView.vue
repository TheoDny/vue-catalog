<script setup lang="ts">
import { getStaffRestocks, staffMutate } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import MultiFilterCombobox from '@/components/staff/MultiFilterCombobox.vue'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { ConfirmActionDialog, EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDebouncedSearch } from '@/composables/useDebouncedSearch'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffCountBy, staffDay, staffNum, staffRows, staffStr } from '@/lib/staff/_shared/staffRecord'
import { filterValuesSelected, toggleFilterValues } from '@/lib/staff/_shared/toggleFilterValues'
import {
    restockAttentionList,
    restockDecidedMeta,
    restockNextStep,
    restockRecentlyDecidedList,
    restockStatusClass,
    restockUnitsClass,
} from '@/lib/staff/restock/restockDisplay'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'DRAFT' },
  { value: 'SENT', label: 'SENT' },
]

const query = useReactiveQuery({ queryKey: ['staff-restocks'], queryFn: () => getStaffRestocks() })
const { search: q, debouncedSearch: debouncedQ, isSearching } = useDebouncedSearch()
const statuses = ref<string[]>([])
const suppliersFilter = ref<string[]>([])
const confirmSendId = ref<string | null>(null)

const rows = computed(() => staffRows(query.data?.items))
const attention = computed(() =>
  restockAttentionList(rows.value, {
    q: debouncedQ.value,
    statuses: statuses.value,
    suppliers: suppliersFilter.value,
  }),
)
const decided = computed(() => restockRecentlyDecidedList(rows.value))
const hasRows = computed(() => rows.value.length > 0)

const suppliers = computed(() => {
  const seen = new Map<string, string>()
  for (const item of staffRows(query.data?.items)) {
    const key = String(item.supplierId ?? item.supplierName ?? '')
    if (!key || seen.has(key)) continue
    seen.set(key, staffStr(item, 'supplierName', staffStr(item, 'supplier')))
  }
  return [...seen.entries()].map(([value, label]) => ({ value, label }))
})

const kpis = computed(() => {
  const list = staffRows(query.data?.items)
  return [
    { 
      label: 'ACCEPTED', 
      value: staffCountBy(list, 'status', 'ACCEPTED', 'PARTIALLY_ACCEPTED'), 
      hint: 'incl. partial', 
      dotClass: 'bg-primary', 
      bgClass: 'bg-primary/10' 
    },
    { 
      label: 'SENT', 
      value: staffCountBy(list, 'status', 'SENT'), 
      hint: 'awaiting decision', 
      dotClass: 'bg-[#f5c96d]', 
      bgClass: 'bg-[#f5c96d]/10',
      active: filterValuesSelected(statuses.value, ['SENT']),
      onClick: () => toggleStatuses('SENT'),
    },
    { 
      label: 'DRAFT', 
      value: staffCountBy(list, 'status', 'DRAFT'), 
      hint: 'editable', 
      dotClass: 'bg-muted-foreground', 
      bgClass: 'bg-muted-foreground/10',
      active: filterValuesSelected(statuses.value, ['DRAFT']),
      onClick: () => toggleStatuses('DRAFT'),
    },
    { 
      label: 'REFUSED', 
      value: staffCountBy(list, 'status', 'REFUSED'), 
      hint: 'terminal', 
      dotClass: 'bg-destructive', 
      bgClass: 'bg-destructive/10' 
    },
  ]
})

function clearFilters(): void {
  q.value = ''
  statuses.value = []
  suppliersFilter.value = []
}

function toggleStatuses(...values: string[]): void {
  statuses.value = toggleFilterValues(statuses.value, values)
}

function lineSummary(item: (typeof attention.value)[number]): string {
  const lines = staffNum(item, 'lineCount') || staffNum(item, 'itemCount')
  const units = staffNum(item, 'orderedUnits') || staffNum(item, 'totalOrdered') || staffNum(item, 'units')
  if (units) return `${lines} lines · ${units} units`
  return `${lines} lines`
}

function acceptedSummary(item: (typeof decided.value)[number]): string {
  const accepted = staffNum(item, 'acceptedUnits') || staffNum(item, 'acceptedQuantity')
  const ordered = staffNum(item, 'orderedUnits') || staffNum(item, 'totalOrdered') || staffNum(item, 'units')
  if (!ordered && !accepted) return lineSummary(item)
  return `${accepted} / ${ordered} units accepted`
}

async function sendDraft(): Promise<void> {
  if (!confirmSendId.value) return
  try {
    await staffMutate(`/staff/restocks/${confirmSendId.value}/send`, 'POST')
    toastSuccess('restock-sent')
    confirmSendId.value = null
    await query.refetch()
  } catch (cause) {
    toastFailure(cause, 'Unable to send restock.')
  }
}
</script>

<template>
  <StaffResourceView title="Restocks" subtitle="Build supplier requests, record decisions, and track incoming units." :loading="query.isPending">
    <template #actions>
      <Button class="h-10 font-bold" as-child>
        <RouterLink to="/staff/restocks/new">+ Create restock</RouterLink>
      </Button>
    </template>
    <StaffKpiGrid :items="kpis" />
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <div class="relative min-w-56 flex-1">
        <Input
          v-model="q"
          class="h-10 w-full pr-9"
          placeholder="Search reference or supplier"
          :aria-busy="isSearching"
        />
        <SearchBusyIcon
          v-if="isSearching"
          class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <div class="min-w-44">
        <MultiFilterCombobox v-model="statuses" :options="STATUS_OPTIONS" placeholder="Status: DRAFT or SENT" />
      </div>
      <div class="min-w-44">
        <MultiFilterCombobox v-model="suppliersFilter" :options="suppliers" placeholder="Supplier: All" />
      </div>
      <button class="text-xs font-bold text-primary" type="button" @click="clearFilters">Clear</button>
    </div>
    <EmptyState
      v-if="!hasRows"
      class="mt-6"
      :title="emptyCopy.restocks.title"
      :description="emptyCopy.restocks.description"
    >
      <template #action>
        <Button as-child>
          <RouterLink to="/staff/restocks/new">+ Create restock</RouterLink>
        </Button>
      </template>
    </EmptyState>
    <template v-else>
      <div class="mt-6 flex items-center justify-between">
        <h2 class="text-lg font-bold">Needs attention</h2>
        <p v-if="attention.length" class="text-xs text-muted-foreground">
          {{ attention.length }} active restocks · newest first
        </p>
      </div>
      <EmptyState
        v-if="!attention.length"
        class="mt-3"
        :title="emptyCopy.restocksAttention.title"
        :description="emptyCopy.restocksAttention.description"
      />
      <article v-for="item in attention" :key="String(item.id)" class="mt-3 rounded-lg border bg-card p-4">
        <div class="flex items-center gap-3">
          <span class="inline-flex h-6 items-center rounded-full px-2 text-[10px] font-bold" :class="restockStatusClass(staffStr(item, 'status'))">
            {{ staffStr(item, 'status') }}
          </span>
          <p class="text-sm font-bold">{{ staffStr(item, 'reference', String(item.id)) }}</p>
        </div>
        <div class="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-sm font-bold">{{ staffStr(item, 'supplierName', staffStr(item, 'supplier')) }}</p>
            <p class="text-xs text-muted-foreground">{{ staffDay(item.updatedAt ?? item.createdAt) }}</p>
          </div>
          <div class="flex gap-16">
            <div>
              <p class="text-xs font-bold text-muted-foreground">REQUEST</p>
              <p class="text-sm">{{ lineSummary(item) }}</p>
            </div>
            <div>
              <p class="text-xs font-bold text-muted-foreground">NEXT STEP</p>
              <p class="text-xs text-muted-foreground">{{ restockNextStep(staffStr(item, 'status')) }}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <template v-if="staffStr(item, 'status').toUpperCase() === 'DRAFT'">
              <Button variant="outline" size="sm" class="h-9 font-bold" as-child>
                <RouterLink :to="`/staff/restocks/${item.id}`">Edit draft</RouterLink>
              </Button>
              <Button size="sm" class="h-9 font-bold" type="button" @click="confirmSendId = String(item.id)">Send</Button>
            </template>
            <Button v-else size="sm" class="h-9 font-bold" as-child>
              <RouterLink :to="`/staff/restocks/${item.id}/decision`">Enter decision</RouterLink>
            </Button>
          </div>
        </div>
      </article>
      <div v-if="decided.length" class="mt-6 flex items-center justify-between">
        <h2 class="text-lg font-bold">Recently decided</h2>
      </div>
      <div v-if="decided.length" class="mt-3 divide-y rounded-lg border bg-card">
        <div v-for="item in decided" :key="String(item.id)" class="flex flex-wrap items-center gap-4 px-4 py-3">
          <span class="inline-flex h-6 items-center rounded-full px-2 text-[10px] font-bold" :class="restockStatusClass(staffStr(item, 'status'))">
            {{ staffStr(item, 'status').replace('_', ' ') }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold">
              {{ staffStr(item, 'reference', String(item.id)) }} · {{ staffStr(item, 'supplierName', staffStr(item, 'supplier')) }}
            </p>
            <p class="text-xs text-muted-foreground">{{ restockDecidedMeta(item) }}</p>
          </div>
          <span class="text-xs">{{ staffNum(item, 'lineCount') || staffNum(item, 'itemCount') }} lines</span>
          <span class="text-xs font-bold" :class="restockUnitsClass(staffStr(item, 'status'))">
            {{ acceptedSummary(item) }}
          </span>
          <RouterLink class="text-xs font-bold text-primary" :to="`/staff/restocks/${item.id}`">View →</RouterLink>
        </div>
      </div>
    </template>
    <ConfirmActionDialog
      :open="!!confirmSendId"
      title="Send restock"
      current-state="DRAFT"
      resulting-state="SENT"
      :email-will-be-sent="false"
      :stock-will-change="false"
      :irreversible="true"
      @update:open="(open) => { if (!open) confirmSendId = null }"
      @confirm="sendDraft"
    />
  </StaffResourceView>
</template>
