<script setup lang="ts">
import { getStaffOrders } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import MultiFilterCombobox from '@/components/staff/MultiFilterCombobox.vue'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { emptyCopy, EmptyState } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useDebouncedSearch } from '@/composables/useDebouncedSearch'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffCountBy, staffDay, staffNum, staffRows, staffStatusClass, staffStr } from '@/lib/staff/_shared/staffRecord'
import { filterValuesSelected, toggleFilterValues } from '@/lib/staff/_shared/toggleFilterValues'
import {
    filterStaffOrders,
    SALE_ORDER_DELIVERY_OPTIONS,
    SALE_ORDER_STATUS_OPTIONS,
} from '@/lib/staff/order/staffOrders'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'

const query = useReactiveQuery({ queryKey: ['staff-orders'], queryFn: () => getStaffOrders() })
const { search: q, debouncedSearch: debouncedQ, isSearching } = useDebouncedSearch()
const statuses = ref<string[]>([])
const deliveries = ref<string[]>([])

const items = computed(() =>
  filterStaffOrders(staffRows(query.data?.items), {
    q: debouncedQ.value,
    statuses: statuses.value,
    deliveries: deliveries.value,
  }),
)

function clearFilters(): void {
  q.value = ''
  statuses.value = []
  deliveries.value = []
}

function toggleStatuses(...values: string[]): void {
  statuses.value = toggleFilterValues(statuses.value, values)
}

function toggleDeliveries(...values: string[]): void {
  deliveries.value = toggleFilterValues(deliveries.value, values)
}

const kpis = computed(() => {
  const list = staffRows(query.data?.items)
  return [
    {
      label: 'PREORDER',
      value: staffCountBy(list, 'status', 'PREORDER'),
      hint: 'awaiting payment',
      dotClass: 'bg-[#f5c96d]',
      bgClass: 'bg-[#f5c96d]/10',
      active: filterValuesSelected(statuses.value, ['PREORDER']),
      onClick: () => toggleStatuses('PREORDER'),
    },
    {
      label: 'PLACED',
      value: staffCountBy(list, 'status', 'PLACED'),
      hint: 'to prepare',
      dotClass: 'bg-primary',
      bgClass: 'bg-primary/10',
      active: filterValuesSelected(statuses.value, ['PLACED']),
      onClick: () => toggleStatuses('PLACED'),
    },
    {
      label: 'PREPARING',
      value: staffCountBy(list, 'status', 'PREPARING'),
      hint: 'in progress',
      dotClass: 'bg-muted-foreground',
      bgClass: 'bg-muted-foreground/10',
      active: filterValuesSelected(statuses.value, ['PREPARING']),
      onClick: () => toggleStatuses('PREPARING'),
    },
    {
      label: 'IN_TRANSIT',
      value: staffCountBy(list, 'status', 'SHIPPED', 'IN_TRANSIT'),
      hint: 'sale order SHIPPED',
      dotClass: 'bg-[#185fa5]',
      bgClass: 'bg-[#185fa5]/10',
      active: filterValuesSelected(deliveries.value, ['IN_TRANSIT']),
      onClick: () => toggleDeliveries('IN_TRANSIT'),
    },
  ]
})
</script>

<template>
  <StaffResourceView title="Sale orders" subtitle="Prioritize payment, fulfilment, and delivery work from one queue." :loading="query.isPending">
    <StaffKpiGrid :items="kpis" />
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <div class="relative min-w-56 flex-1">
        <Input
          v-model="q"
          class="h-10 w-full pr-9"
          placeholder="Search reference or customer email"
          :aria-busy="isSearching"
        />
        <SearchBusyIcon
          v-if="isSearching"
          class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <div class="min-w-44">
        <MultiFilterCombobox v-model="statuses" :options="SALE_ORDER_STATUS_OPTIONS" placeholder="Order status: All" />
      </div>
      <div class="min-w-44">
        <MultiFilterCombobox v-model="deliveries" :options="SALE_ORDER_DELIVERY_OPTIONS" placeholder="Delivery: All" />
      </div>
      <button class="text-xs font-bold text-primary" type="button" @click="clearFilters">Clear</button>
    </div>
    <EmptyState
      v-if="!items.length"
      class="mt-6"
      :title="emptyCopy.saleOrders.title"
      :description="emptyCopy.saleOrders.description"
    />
    <div v-else class="mt-5 overflow-x-auto rounded-md border bg-card">
      <Table>
        <TableHeader>
            <TableRow class="h-12 bg-page text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <TableHead>Order / email</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Delivery</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>TTC</TableHead>
            <TableHead class="text-right">Next action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="item in items" :key="String(item.id)">
            <TableCell>
              <p class="text-sm font-bold">{{ staffStr(item, 'reference', String(item.id)) }}</p>
              <p class="text-xs text-muted-foreground">{{ staffStr(item, 'email', staffStr(item, 'customerEmail')) }}</p>
            </TableCell>
            <TableCell class="text-xs">{{ staffDay(item.createdAt ?? item.placedAt) }}</TableCell>
            <TableCell>
              <span class="inline-flex h-6 items-center rounded-full px-2 text-[10px] font-bold" :class="staffStatusClass(staffStr(item, 'status'))">
                {{ staffStr(item, 'status') }}
              </span>
            </TableCell>
            <TableCell class="text-xs">{{ staffStr(item, 'deliveryStatus') }}</TableCell>
            <TableCell class="text-xs">{{ staffNum(item, 'itemCount') || staffNum(item, 'lineCount') || '—' }}</TableCell>
            <TableCell class="text-sm font-bold">€{{ staffNum(item, 'totalTtc').toFixed(2) }}</TableCell>
            <TableCell class="text-right">
              <Button size="sm" class="h-8 font-bold" as-child>
                <RouterLink :to="`/staff/orders/${item.id}`">View →</RouterLink>
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </StaffResourceView>
</template>
