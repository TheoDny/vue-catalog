<script setup lang="ts">
import { getStaffMovements, getStaffProducts } from '@/api/staff'
import MultiFilterCombobox from '@/components/staff/MultiFilterCombobox.vue'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
import { EmptyState, emptyCopy } from '@/components/states'
import { Input } from '@/components/ui/input'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffCountBy, staffDay, staffNum, staffRows, staffStatusClass, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand, staffProductName, staffProductThumbUrl } from '@/lib/staff/product/staffProductIdentity'
import { filterValuesSelected, toggleFilterValues } from '@/lib/staff/_shared/toggleFilterValues'
import { staffMovementsQuery } from '@/lib/staff/movement/staffMovementsQuery'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const REASONS = [
  { value: 'SALE_RESERVED', label: 'SALE_RESERVED' },
  { value: 'PREORDER_RELEASED', label: 'PREORDER_RELEASED' },
  { value: 'SALE_CANCELLED_RELEASE', label: 'SALE_CANCELLED_RELEASE' },
  { value: 'RESTOCK_ACCEPTED', label: 'RESTOCK_ACCEPTED' },
]

const route = useRoute()
const productIds = ref<string[]>(route.query.productId ? [String(route.query.productId)] : [])
const reasons = ref<string[]>([])
const from = ref('')
const to = ref('')

watch(
  () => route.query.productId,
  (value) => {
    if (value) productIds.value = [String(value)]
  },
)

const products = useReactiveQuery({ queryKey: ['staff-products-picker'], queryFn: () => getStaffProducts('?page=1') })
const productOptions = computed(() =>
  (products.data?.items ?? []).map((item) => ({
    value: String(item.id),
    label: String(item.name ?? item.sku ?? item.id),
  })),
)

const queryString = computed(() =>
  staffMovementsQuery({
    productId: productIds.value.length === 1 ? productIds.value[0] : undefined,
    reason: reasons.value.length === 1 ? reasons.value[0] : undefined,
    from: from.value || undefined,
    to: to.value || undefined,
  }),
)
const query = useReactiveQuery({
  queryKey: computed(() => ['stock-movements', queryString.value]),
  queryFn: () => getStaffMovements(queryString.value),
})

const items = computed(() => {
  let rows = staffRows(query.data?.items)
  if (productIds.value.length > 1) {
    const set = new Set(productIds.value)
    rows = rows.filter((row) => set.has(staffStr(row, 'productId')))
  }
  if (reasons.value.length > 1) {
    const set = new Set(reasons.value)
    rows = rows.filter((row) => set.has(staffStr(row, 'reason', staffStr(row, 'type'))))
  }
  return rows
})

const RELEASE_REASONS = ['PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE']

function toggleReasons(...values: string[]): void {
  reasons.value = toggleFilterValues(reasons.value, values)
}

const kpis = computed(() => [
  {
    label: 'TOTAL MOVEMENTS',
    value: items.value.length,
    hint: 'in this range',
    dotClass: 'bg-primary',
    bgClass: 'bg-primary/10',
  },
  {
    label: 'SALE_RESERVED',
    value: staffCountBy(items.value, 'reason', 'SALE_RESERVED'),
    hint: 'reservations',
    dotClass: 'bg-destructive',
    bgClass: 'bg-destructive/10',
    active: filterValuesSelected(reasons.value, ['SALE_RESERVED']),
    onClick: () => toggleReasons('SALE_RESERVED'),
  },
  {
    label: 'RELEASES',
    value: staffCountBy(items.value, 'reason', 'PREORDER_RELEASED', 'SALE_CANCELLED_RELEASE'),
    hint: 'PREORDER + cancel',
    dotClass: 'bg-[#f5c96d]',
    bgClass: 'bg-[#f5c96d]/10',
    active: filterValuesSelected(reasons.value, RELEASE_REASONS),
    onClick: () => toggleReasons(...RELEASE_REASONS),
  },
  {
    label: 'RESTOCK_ACCEPTED',
    value: staffCountBy(items.value, 'reason', 'RESTOCK_ACCEPTED'),
    hint: 'inbound units',
    dotClass: 'bg-muted-foreground',
    bgClass: 'bg-muted-foreground/10',
    active: filterValuesSelected(reasons.value, ['RESTOCK_ACCEPTED']),
    onClick: () => toggleReasons('RESTOCK_ACCEPTED'),
  },
])

const groups = computed(() => {
  const map = new Map<string, StaffRow[]>()
  for (const row of items.value) {
    const key = staffDay(row.createdAt ?? row.occurredAt)
    const list = map.get(key) ?? []
    list.push(row)
    map.set(key, list)
  }
  return [...map.entries()]
})

const catalogById = computed(() => {
  const map = new Map<string, StaffRow>()
  for (const item of staffRows(products.data?.items)) {
    map.set(staffStr(item, 'id'), item)
  }
  return map
})

function movementProduct(row: StaffRow): StaffRow {
  const catalog = catalogById.value.get(staffStr(row, 'productId', ''))
  return catalog ? { ...catalog, ...row } : row
}

function delta(row: StaffRow): number {
  const value = staffNum(row, 'delta')
  if (value) return value
  const qty = staffNum(row, 'quantity')
  const reason = staffStr(row, 'reason').toUpperCase()
  if (reason.includes('RESERVED')) return -Math.abs(qty || 1)
  return qty
}

function clearFilters(): void {
  productIds.value = []
  reasons.value = []
  from.value = ''
  to.value = ''
}
</script>

<template>
  <StaffResourceView title="Stock movements" subtitle="Global registry across all products · newest entries first" :loading="query.isPending">
    <template #actions>
      <span class="inline-flex h-7 items-center rounded-full border bg-page px-3 text-xs font-bold text-muted-foreground">IMMUTABLE AUDIT LOG</span>
    </template>
    <StaffKpiGrid :items="kpis" />
    <div class="mt-5 grid gap-4 md:grid-cols-3">
      <div>
        <p class="mb-2 text-[10px] font-bold tracking-wide text-muted-foreground">PRODUCT</p>
        <MultiFilterCombobox v-model="productIds" :options="productOptions" placeholder="All products" />
      </div>
      <div>
        <p class="mb-2 text-[10px] font-bold tracking-wide text-muted-foreground">REASON</p>
        <MultiFilterCombobox v-model="reasons" :options="REASONS" placeholder="All movement reasons" />
      </div>
      <div>
        <p class="mb-2 text-[10px] font-bold tracking-wide text-muted-foreground">DATE RANGE</p>
        <div class="flex items-center gap-2">
          <Input v-model="from" class="h-10" type="date" />
          <Input v-model="to" class="h-10" type="date" />
          <button class="text-xs font-bold text-primary" type="button" @click="clearFilters">Clear</button>
        </div>
      </div>
    </div>
    <EmptyState
      v-if="!items.length"
      class="mt-6"
      :title="emptyCopy.stockMovements.title"
      :description="emptyCopy.stockMovements.description"
    />
    <section v-else class="mt-5 rounded-lg border bg-card p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-xs font-bold tracking-wide">MOVEMENT LEDGER</h2>
        <p class="text-xs text-muted-foreground">{{ items.length }} entries · timestamps shown in local time</p>
      </div>
      <template v-for="[day, rows] in groups" :key="day">
        <p class="mb-3 mt-5 text-xs font-bold text-muted-foreground bg-muted-foreground/10 rounded-md p-2">{{ day }}</p>
        <article v-for="item in rows" :key="staffStr(item, 'id')" class="border-b py-2">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="grow">
              <StaffProductIdentity
                :name="staffProductName(movementProduct(item), staffStr(item, 'productName'))"
                :brand="staffProductBrand(movementProduct(item))"
                :image-url="staffProductThumbUrl(movementProduct(item))"
                :hint="`SKU ${staffStr(item, 'sku')} · ${staffStr(item, 'createdAt', staffStr(item, 'occurredAt'))}`"
              />
              <span class="mt-2 inline-flex h-5 items-center rounded-full px-2 text-[10px] font-bold" :class="staffStatusClass(staffStr(item, 'reason', staffStr(item, 'type')))">
                {{ staffStr(item, 'reason', staffStr(item, 'type')) }}
              </span>
            </div>
            <div class="w-40">
              <p class="text-[10px] font-bold text-muted-foreground">REFERENCE</p>
              <RouterLink v-if="item.orderId" class="text-xs font-medium text-primary" :to="`/staff/orders/${item.orderId}`">
                {{ staffStr(item, 'saleOrderReference', staffStr(item, 'reference')) }}
              </RouterLink>
              <RouterLink v-else-if="item.restockId" class="text-xs font-medium text-primary" :to="`/staff/restocks/${item.restockId}`">
                {{ staffStr(item, 'restockReference', staffStr(item, 'reference')) }}
              </RouterLink>
              <p v-else class="text-xs font-medium text-primary">{{ staffStr(item, 'saleOrderReference', staffStr(item, 'restockReference', staffStr(item, 'reference'))) }}</p>
            </div>
            <div class="w-36">
              <p class="text-[10px] font-bold text-muted-foreground">ACTOR</p>
              <p class="text-xs">{{ staffStr(item, 'actorName', item.actorAccountId ? 'Staff' : 'Order system') }}</p>
            </div>
            <div class="w-24">
              <p class="text-[10px] font-bold text-muted-foreground">CHANGE</p>
              <p class="text-xl font-bold" :class="delta(item) >= 0 ? 'text-primary' : 'text-destructive'">
                {{ delta(item) > 0 ? `+${delta(item)}` : delta(item) }}
              </p>
            </div>
            <div class="w-32">
              <p class="text-[10px] font-bold text-muted-foreground">RESULTING STOCK</p>
              <p class="text-lg font-bold">{{ staffNum(item, 'resultingQuantity') }} units</p>
            </div>
          </div>
        </article>
      </template>
    </section>
  </StaffResourceView>
</template>
