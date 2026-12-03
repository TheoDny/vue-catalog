<script setup lang="ts">
import { getStaffProducts } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useDebouncedSearch } from '@/composables/useDebouncedSearch'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { staffDay, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { toggleExclusiveValue } from '@/lib/staff/_shared/toggleFilterValues'
import { staffProductsQuery } from '@/lib/staff/product/staffProductQuery'
import { keepPreviousData } from '@tanstack/vue-query'
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

const ALL = 'all' as const

const { search: q, debouncedSearch: debouncedQ, isSearching, trackFetching } = useDebouncedSearch()
const published = ref<typeof ALL | 'true' | 'false'>(ALL)
const stock = ref<typeof ALL | 'OUT' | 'LOW'>(ALL)
const supplier = ref<typeof ALL | 'NONE' | 'ANY'>(ALL)
const page = ref(1)

const queryString = computed(() =>
  staffProductsQuery({
    q: debouncedQ.value,
    published: published.value === ALL ? '' : published.value,
    stock: stock.value === ALL ? '' : stock.value,
    supplier: supplier.value === ALL ? undefined : supplier.value,
    page: page.value,
  }),
)

const products = useReactiveQuery({
  queryKey: computed(() => ['staff-products', queryString.value]),
  queryFn: () => getStaffProducts(queryString.value),
  placeholderData: keepPreviousData,
})
trackFetching(() => products.isFetching)

watch([debouncedQ, published, stock, supplier], () => {
  page.value = 1
})

const items = computed(() => (products.data?.items ?? []) as StaffRow[])

const kpis = computed(() => {
  const list = items.value
  const stockOf = (item: StaffRow) => staffNum(item, 'stockQuantity')
  return [
    {
      label: 'TOTAL PRODUCTS',
      value: products.data?.totalItems ?? list.length,
      hint: 'on this page',
      dotClass: 'bg-primary',
      bgClass: 'bg-primary/10',
    },
    {
      label: 'LOW STOCK',
      value: list.filter((item) => stockOf(item) >= 1 && stockOf(item) <= 5).length,
      hint: '1–5 units remaining',
      dotClass: 'bg-[#f5c96d]',
      bgClass: 'bg-[#f5c96d]/10',
      active: stock.value === 'LOW',
      onClick: () => {
        stock.value = toggleExclusiveValue(stock.value, 'LOW', ALL)
      },
    },
    {
      label: 'OUT OF STOCK',
      value: list.filter((item) => stockOf(item) === 0).length,
      hint: 'require replenishment',
      dotClass: 'bg-destructive',
      bgClass: 'bg-destructive/10',
      active: stock.value === 'OUT',
      onClick: () => {
        stock.value = toggleExclusiveValue(stock.value, 'OUT', ALL)
      },
    },
    {
      label: 'HIDDEN PRODUCTS',
      value: list.filter((item) => item.published === false).length,
      hint: 'not shown to shoppers',
      dotClass: 'bg-muted-foreground',
      bgClass: 'bg-muted-foreground/10',
      active: published.value === 'false',
      onClick: () => {
        published.value = toggleExclusiveValue(published.value, 'false', ALL)
      },
    },
  ]
})

function stockClass(qty: number): string {
  if (qty === 0) return 'bg-[#fdecec] text-destructive'
  if (qty <= 5) return 'bg-[#fff1d7] text-[#a45d12]'
  return 'bg-soft text-primary'
}
</script>

<template>
  <StaffLayout>
    <h1 class="text-3xl font-bold">Stock</h1>
    <p class="mt-2 text-sm text-muted-foreground">Exact quantities and catalog publication</p>
    <StaffKpiGrid v-if="products.data" class="mt-6" :items="kpis" />
    <div class="mt-5 flex flex-wrap items-center gap-3 rounded-md border bg-card p-3">
      <div class="relative w-97.5 max-w-full">
        <Input
          v-model="q"
          class="h-9 w-full rounded-md bg-page pr-9"
          placeholder="Search product, SKU, or brand…"
          :aria-busy="isSearching"
        />
        <SearchBusyIcon
          v-if="isSearching"
          class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <Select v-model="published">
        <SelectTrigger class="h-9 min-w-40 rounded-md bg-page">
          <SelectValue placeholder="All publication" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="ALL">All publication</SelectItem>
            <SelectItem value="true">Visible</SelectItem>
            <SelectItem value="false">Hidden</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select v-model="stock">
        <SelectTrigger class="h-9 min-w-35 rounded-md bg-page">
          <SelectValue placeholder="All stock" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="ALL">All stock</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="OUT">Out</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select v-model="supplier">
        <SelectTrigger class="h-9 min-w-40 rounded-md bg-page">
          <SelectValue placeholder="All suppliers" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="ALL">All suppliers</SelectItem>
            <SelectItem value="NONE">None</SelectItem>
            <SelectItem value="ANY">Any</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button class="ml-auto h-9 font-bold" as-child>
        <RouterLink to="/staff/products/new">+ Create product</RouterLink>
      </Button>
    </div>
    <PageSkeleton v-if="products.isPending && !products.data" class="mt-6" variant="table" />
    <template v-else>
      <div class="mt-5 overflow-x-auto rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow class="h-12 bg-page text-xs font-bold uppercase tracking-wide text-muted-foreground">
              <TableHead>Product</TableHead>
              <TableHead>Leaf category</TableHead>
              <TableHead>Exact stock</TableHead>
              <TableHead>Catalog</TableHead>
              <TableHead>TTC</TableHead>
              <TableHead>VAT</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead>Supply</TableHead>
              <TableHead class="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="item in items" :key="staffStr(item, 'id')">
              <TableCell>
                <div class="flex items-center gap-3">
                  <img
                    v-if="item.primaryImageUrl"
                    :src="String(item.primaryImageUrl)"
                    alt=""
                    class="size-10 rounded-md object-cover"
                  />
                  <span v-else class="size-10 rounded-md bg-soft" />
                  <div>
                    <p class="text-sm font-bold">{{ staffStr(item, 'name') }}</p>
                    <p class="text-[10px] text-muted-foreground">SKU {{ staffStr(item, 'sku') }} · {{ staffStr(item, 'brand') }}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell class="text-xs">{{ staffStr(item, 'categoryPath') }}</TableCell>
              <TableCell>
                <span class="inline-flex h-8 items-center rounded-full px-3 text-sm font-bold" :class="stockClass(staffNum(item, 'stockQuantity'))">
                  {{ staffNum(item, 'stockQuantity') }} units
                </span>
              </TableCell>
              <TableCell class="text-xs font-bold" :class="item.published === false ? 'text-muted-foreground' : 'text-primary'">
                {{ item.published === false ? 'Hidden' : 'Visible' }}
              </TableCell>
              <TableCell class="text-xs font-bold">€{{ staffNum(item, 'priceTtc').toFixed(2) }}</TableCell>
              <TableCell class="text-xs">{{ item.vatPercentage != null ? `${item.vatPercentage}%` : '—' }}</TableCell>
              <TableCell class="text-xs text-muted-foreground">{{ staffDay(item.updatedAt) }}</TableCell>
              <TableCell class="text-xs">{{ staffNum(item, 'supplierCount') }} suppliers</TableCell>
              <TableCell class="text-right text-xs font-bold text-primary">
                <RouterLink :to="`/staff/products/${item.id}`">Edit</RouterLink>
                ·
                <RouterLink :to="`/staff/movements?productId=${item.id}`">Movements</RouterLink>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <div v-if="(products.data?.pageCount ?? 1) > 1" class="mt-4 flex gap-2">
        <Button variant="outline" type="button" :disabled="page <= 1" @click="page -= 1">Previous</Button>
        <Button variant="outline" type="button" :disabled="page >= (products.data?.pageCount ?? 1)" @click="page += 1">Next</Button>
      </div>
    </template>
  </StaffLayout>
</template>
