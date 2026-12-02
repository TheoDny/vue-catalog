<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffProducts, getStaffSuppliers, staffMutate } from '@/api/staff'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { EmptyState, emptyCopy } from '@/components/states'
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
import { Textarea } from '@/components/ui/textarea'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductsQuery } from '@/lib/staff/product/staffProductQuery'
import {
    SUPPLIER_PREVIEW_LIMIT,
    filterSuppliers,
    supplierCategoriesFromProducts,
    supplierCategoryHint,
    supplierCoverageKpis,
    supplierCreateValid,
    supplierInitials,
    supplierProductCount,
    supplierTone,
    unassignedProductNames,
} from '@/lib/staff/supplier/staffSuppliers'
import { toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { RiSearchLine } from '@remixicon/vue'
import { useQueryClient } from '@tanstack/vue-query'
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

const session = useSessionStore()
const queryClient = useQueryClient()
const query = useReactiveQuery({ queryKey: ['staff-suppliers'], queryFn: () => getStaffSuppliers() })
const unassigned = useReactiveQuery({
  queryKey: ['staff-products-unassigned'],
  queryFn: () => getStaffProducts(staffProductsQuery({ supplier: 'NONE', page: 1 })),
})
const linked = useReactiveQuery({
  queryKey: ['staff-products-linked'],
  queryFn: () => getStaffProducts(staffProductsQuery({ supplier: 'ANY', page: 1 })),
})
const search = ref('')
const expanded = ref(false)
const createOpen = ref(false)
const name = ref('')
const description = ref('')
const error = ref<string | null>(null)
const canWrite = session.me?.role === 'MANAGER' || session.me?.role === 'ADMIN'

const rows = computed(() => staffRows(query.data?.items))
const coverageById = ref<Record<string, { count: number; hint: string }>>({})

watch(
  rows,
  async (list) => {
    const next = { ...coverageById.value }
    await Promise.all(
      list.map(async (row) => {
        const supplierId = staffStr(row, 'id')
        if (!supplierId || supplierId === '—') return
        const page = await queryClient.fetchQuery({
          queryKey: ['staff-products-supplier', supplierId],
          queryFn: () => getStaffProducts(staffProductsQuery({ supplier: supplierId, page: 1 })),
        })
        const items = staffRows(page.items)
        next[supplierId] = {
          count: page.totalItems ?? items.length,
          hint: supplierCategoriesFromProducts(items),
        }
      }),
    )
    coverageById.value = next
  },
  { immediate: true },
)

const enrichedRows = computed(() =>
  rows.value.map((row) => {
    const extra = coverageById.value[staffStr(row, 'id')]
    if (!extra) return row
    return {
      ...row,
      productCount: extra.count,
      categoryHint: extra.hint || supplierCategoryHint(row),
    }
  }),
)
const filtered = computed(() => filterSuppliers(enrichedRows.value, search.value))
const shown = computed(() =>
  expanded.value || filtered.value.length <= SUPPLIER_PREVIEW_LIMIT
    ? filtered.value
    : filtered.value.slice(0, SUPPLIER_PREVIEW_LIMIT),
)
const unassignedRows = computed(() => staffRows(unassigned.data?.items))
const kpis = computed(() =>
  supplierCoverageKpis({
    supplierCount: query.data?.totalItems ?? rows.value.length,
    linkedProductCount: linked.data?.totalItems ?? 0,
    unassignedCount: unassigned.data?.totalItems ?? unassignedRows.value.length,
  }),
)
const attentionNames = computed(() => unassignedProductNames(unassignedRows.value))

function openCreate(): void {
  error.value = null
  name.value = ''
  description.value = ''
  createOpen.value = true
}

function descriptionOf(row: StaffRow): string {
  const value = staffStr(row, 'description', '')
  return value === '—' ? '' : value
}

async function create(): Promise<void> {
  error.value = null
  if (!supplierCreateValid(name.value, description.value)) {
    error.value = 'Name is required and unique. Description must be 1–2000 characters.'
    return
  }
  try {
    await staffMutate('/staff/suppliers', 'POST', { name: name.value.trim(), description: description.value.trim() })
    toastSuccess('saved')
    createOpen.value = false
    await query.refetch()
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to create supplier.'
  }
}
</script>

<template>
  <StaffResourceView
    title="Supplier coverage"
    subtitle="Connect every product to a trusted source and spot gaps before they affect stock."
    :loading="query.isPending"
  >
    <template v-if="canWrite" #actions>
      <Button class="h-11 min-w-50.5 rounded-[9px] text-sm font-bold" type="button" @click="openCreate">
        + Create supplier
      </Button>
    </template>

    <StaffKpiGrid :items="kpis" />

    <EmptyState
      v-if="!rows.length"
      class="mt-6"
      :title="emptyCopy.suppliers.title"
      :description="emptyCopy.suppliers.description"
    >
      <template v-if="canWrite" #action>
        <Button class="font-bold" type="button" @click="openCreate">+ Create supplier</Button>
      </template>
    </EmptyState>

    <section v-else class="relative mt-6 rounded-xl border bg-card p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold">Supplier network</h2>
          <p class="mt-1 text-xs text-muted-foreground">
            {{ filtered.length }} supplier{{ filtered.length === 1 ? '' : 's' }}  -  sorted by linked products
          </p>
        </div>
        <div class="flex h-9 w-64.5 max-w-full items-center gap-2 rounded border bg-page px-3 text-xs text-muted-foreground">
          <RiSearchLine class="size-3 shrink-0" />
          <Input
            v-model="search"
            class="h-8 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
            placeholder="Search suppliers"
          />
        </div>
      </div>

      <EmptyState
        v-if="!filtered.length"
        class="mt-4"
        :title="emptyCopy.suppliersFilter.title"
        :description="emptyCopy.suppliersFilter.description"
      />

      <article
        v-for="(item, index) in shown"
        :key="staffStr(item, 'id')"
        class="mt-3 flex min-h-28 items-center justify-between rounded-lg px-4 py-4"
        :class="index === 0 ? 'border border-[#bfd8ce] bg-[#f8fbf9]' : 'border bg-card'"
      >
        <div class="flex min-w-0 gap-3">
          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-md text-sm font-extrabold"
            :class="supplierTone(index).avatar"
          >
            {{ supplierInitials(staffStr(item, 'name')) }}
          </span>
          <div class="min-w-0">
            <p class="text-lg font-bold">{{ staffStr(item, 'name') }}</p>
            <p v-if="descriptionOf(item)" class="text-xs text-muted-foreground">{{ descriptionOf(item) }}</p>
            <p class="mt-2 flex flex-wrap items-center gap-2">
              <span
                class="inline-flex h-5.75 items-center justify-center rounded-full px-3 text-xs font-bold"
                :class="supplierTone(index).pill"
              >
                {{ supplierProductCount(item) }} product{{ supplierProductCount(item) === 1 ? '' : 's' }}
              </span>
              <span v-if="supplierCategoryHint(item)" class="text-xs text-muted-foreground">
                {{ supplierCategoryHint(item) }}
              </span>
            </p>
          </div>
        </div>
        <RouterLink
          :to="`/staff/suppliers/${staffStr(item, 'id')}`"
          class="inline-flex h-9 w-25.5 shrink-0 items-center justify-center rounded-md border border-primary text-xs font-bold text-primary"
        >
          Manage &gt;
        </RouterLink>
      </article>

      <button
        v-if="filtered.length > SUPPLIER_PREVIEW_LIMIT"
        class="mt-4 w-full text-center text-xs font-bold text-primary"
        type="button"
        @click="expanded = !expanded"
      >
        {{ expanded ? 'Show fewer suppliers' : `View all ${filtered.length} suppliers` }}
      </button>

      <div class="mt-5 border-t pt-4">
        <p class="text-xs font-bold tracking-wide text-muted-foreground">NEEDS ATTENTION · NO SUPPLIER</p>
        <p v-if="attentionNames.length" class="mt-2 text-xs text-muted-foreground">{{ attentionNames.join(' · ') }}</p>
        <p v-else class="mt-2 text-xs text-muted-foreground">Every product has a supplier.</p>
      </div>
    </section>

    <Dialog v-model:open="createOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-lg font-bold">Create supplier</DialogTitle>
          <DialogDescription>Name is unique. Description is required (1–2000 characters). There is no delete or inactive toggle.</DialogDescription>
        </DialogHeader>
        <form class="grid gap-3" @submit.prevent="create">
          <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
          <div>
            <Label for="supplier-name">Name</Label>
            <Input id="supplier-name" v-model="name" class="mt-1 h-10" maxlength="120" required />
          </div>
          <div>
            <Label for="supplier-description">Description</Label>
            <Textarea id="supplier-description" v-model="description" class="mt-1 min-h-19.5" maxlength="2000" required />
            <p class="mt-1 text-[10px] text-muted-foreground">{{ description.length }} / 2000 characters</p>
          </div>
          <DialogFooter class="mt-2">
            <Button variant="outline" type="button" @click="createOpen = false">Cancel</Button>
            <Button class="font-bold" type="submit">Create supplier</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </StaffResourceView>
</template>
