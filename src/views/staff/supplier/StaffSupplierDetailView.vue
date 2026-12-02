<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffProducts, getStaffSupplier, getStaffSuppliers, staffMutate } from '@/api/staff'
import StaffKpiGrid from '@/components/staff/StaffKpiGrid.vue'
import { EmptyState, PageSkeleton, emptyCopy } from '@/components/states'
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
import StaffLayout from '@/layouts/StaffLayout.vue'
import { staffNum, staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductsQuery } from '@/lib/staff/product/staffProductQuery'
import {
    linkableProducts,
    mergeSupplierProducts,
    supplierDetailKpis,
    supplierLinkedRows,
    supplierProductCategory,
    supplierProductId,
    supplierProductImageUrl,
    supplierProductStock,
    supplierProductVisibility,
    supplierStockWarn,
    supplierUpdatedCopy
} from '@/lib/staff/supplier/staffSupplierDetail'
import { supplierCreateValid } from '@/lib/staff/supplier/staffSuppliers'
import { toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import { RiSearchLine } from '@remixicon/vue'
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const session = useSessionStore()
const route = useRoute()
const id = computed(() => String(route.params.supplierId))
const query = useReactiveQuery({
  queryKey: computed(() => ['staff-supplier', id.value]),
  queryFn: () => getStaffSupplier(id.value),
  retry: false,
})
const list = useReactiveQuery({ queryKey: ['staff-suppliers'], queryFn: () => getStaffSuppliers() })
const coverage = useReactiveQuery({
  queryKey: computed(() => ['staff-products-supplier', id.value]),
  queryFn: () => getStaffProducts(staffProductsQuery({ supplier: id.value, page: 1 })),
})
const pickerQ = ref('')
const pickerQuery = computed(() => staffProductsQuery({ q: pickerQ.value, page: 1 }))
const catalog = useReactiveQuery({
  queryKey: computed(() => ['staff-products-picker', pickerQuery.value]),
  queryFn: () => getStaffProducts(pickerQuery.value),
})
const fromList = computed(
  () => staffRows(list.data?.items).find((item) => staffStr(item, 'id') === id.value) ?? ({} as StaffRow),
)
const row = computed(() => ({ ...fromList.value, ...(query.data ?? {}) }) as StaffRow)
const products = computed(() =>
  mergeSupplierProducts(supplierLinkedRows(row.value), staffRows(coverage.data?.items)),
)
const pageLoading = computed(() => query.isPending && coverage.isPending && !staffStr(fromList.value, 'id', ''))
const kpis = computed(() => supplierDetailKpis(products.value))
const linkedIds = computed(() => products.value.map(supplierProductId).filter(Boolean))
const pickerRows = computed(() => linkableProducts(staffRows(catalog.data?.items), linkedIds.value))
const name = ref('')
const description = ref('')
const saveError = ref<string | null>(null)
const linkError = ref<string | null>(null)
const linkOpen = ref(false)
const selectedIds = ref<string[]>([])
const canWrite = session.me?.role === 'MANAGER' || session.me?.role === 'ADMIN'

watch(
  row,
  (data) => {
    const nextName = staffStr(data, 'name', '')
    const nextDescription = staffStr(data, 'description', '')
    if (nextName && nextName !== '—') name.value = nextName
    if (nextDescription && nextDescription !== '—') description.value = nextDescription
  },
  { immediate: true },
)

function skuLine(product: StaffRow): string {
  const sku = staffStr(product, 'sku', '')
  const visibility = supplierProductVisibility(product)
  if (sku && sku !== '—' && visibility) return `${sku} · ${visibility}`
  if (sku && sku !== '—') return sku
  return visibility
}

function openLink(): void {
  linkError.value = null
  pickerQ.value = ''
  selectedIds.value = []
  linkOpen.value = true
}

async function save(): Promise<void> {
  saveError.value = null
  if (!supplierCreateValid(name.value, description.value)) {
    saveError.value = 'Name is required and unique. Description must be 1–2000 characters.'
    return
  }
  try {
    await staffMutate(`/staff/suppliers/${id.value}`, 'PATCH', {
      name: name.value.trim(),
      description: description.value.trim(),
      version: staffNum(row.value, 'version') || 1,
    })
    toastSuccess('saved')
    await query.refetch()
  } catch (cause) {
    saveError.value = cause instanceof ApiError ? cause.message : 'Unable to save supplier.'
  }
}

async function linkSelected(): Promise<void> {
  if (!selectedIds.value.length) return
  linkError.value = null
  try {
    await Promise.all(
      selectedIds.value.map((productId) => staffMutate(`/staff/products/${productId}/suppliers/${id.value}`, 'PUT')),
    )
    toastSuccess('saved')
    linkOpen.value = false
    selectedIds.value = []
    await Promise.all([query.refetch(), coverage.refetch()])
  } catch (cause) {
    linkError.value = cause instanceof ApiError ? cause.message : 'Unable to link products.'
  }
}

async function unlink(productId: string): Promise<void> {
  await staffMutate(`/staff/products/${productId}/suppliers/${id.value}`, 'DELETE')
  await Promise.all([query.refetch(), coverage.refetch()])
}
</script>

<template>
  <StaffLayout>
    <PageSkeleton v-if="pageLoading" variant="table" />
    <template v-else>
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-[26px] font-bold">{{ staffStr(row, 'name', 'Supplier') }}</h1>
          <p class="mt-2 text-sm text-muted-foreground">Supplier detail · identity and product coverage</p>
        </div>
        <Button class="h-10 min-w-38.5 font-bold" variant="outline" as-child>
          <RouterLink to="/staff/suppliers">← All suppliers</RouterLink>
        </Button>
      </div>

      <section class="mt-4 rounded-lg border bg-card px-6 py-5">
        <h2 class="text-lg font-bold">Supplier information</h2>
        <form class="mt-4" @submit.prevent="save">
          <p v-if="saveError" class="mb-3 text-sm text-destructive">{{ saveError }}</p>
          <div class="flex flex-col gap-8 md:flex-row">
            <div class="min-w-0 flex-1">
              <Label for="supplier-detail-name" class="text-xs font-bold tracking-wide">
                NAME <span class="text-destructive">*</span>
              </Label>
              <Input
                id="supplier-detail-name"
                v-model="name"
                class="mt-2 h-10.5"
                maxlength="120"
                required
                :disabled="!canWrite"
              />
              <p class="mt-2 text-[10px] text-muted-foreground">Required and unique across suppliers.</p>
            </div>
            <div class="min-w-0 flex-1">
              <Label for="supplier-detail-description" class="text-xs font-bold tracking-wide">
                DESCRIPTION <span class="text-destructive">*</span>
              </Label>
              <Textarea
                id="supplier-detail-description"
                v-model="description"
                class="mt-2 min-h-19.5"
                maxlength="2000"
                required
                :disabled="!canWrite"
              />
              <p class="mt-1 text-[10px] text-muted-foreground">{{ description.length }} / 2000 characters</p>
            </div>
          </div>
          <div class="mt-3 flex items-center justify-between border-t pt-4">
            <p class="text-xs text-muted-foreground">{{ supplierUpdatedCopy(row) }}</p>
            <Button v-if="canWrite" class="h-9.5 min-w-47.5 font-bold" type="submit">Save supplier details</Button>
          </div>
        </form>
      </section>

      <section class="mt-4 rounded-lg border bg-card px-6 py-5">
        <div class="flex items-start justify-between gap-3">
          <h2 class="text-lg font-bold">Linked-product coverage</h2>
          <Button v-if="canWrite" class="h-10 min-w-38 font-bold" type="button" @click="openLink">＋ Link products</Button>
        </div>
        <StaffKpiGrid class="mt-4" :items="kpis" />

        <EmptyState
          v-if="!products.length"
          class="mt-4"
          :title="emptyCopy.supplierProducts.title"
          :description="emptyCopy.supplierProducts.description"
        >
          <template v-if="canWrite" #action>
            <Button class="font-bold" type="button" @click="openLink">＋ Link products</Button>
          </template>
        </EmptyState>

        <template v-else>
          <div class="mt-4 hidden rounded bg-sidebar px-4 text-[10px] font-bold text-muted-foreground md:flex md:h-9 md:items-center">
            <span class="w-128 max-w-[50%]">PRODUCT</span>
            <span class="grow">LEAF CATEGORY</span>
            <span class="w-35 text-right">EXACT STOCK</span>
            <span class="w-22.5 text-right">ACTION</span>
          </div>
          <div v-for="(product, index) in products" :key="supplierProductId(product) || index">
            <div v-if="index" class="mx-4 h-px bg-border" />
            <div class="flex flex-wrap items-center gap-3 px-4 py-3 md:flex-nowrap">
              <div class="flex w-full min-w-0 items-center gap-3 md:w-128 md:max-w-[50%]">
                <img
                  v-if="supplierProductImageUrl(product)"
                  :src="supplierProductImageUrl(product)"
                  alt=""
                  class="size-10 shrink-0 rounded-md object-cover"
                />
                <span v-else class="size-10 shrink-0 rounded-md bg-soft" />
                <div class="min-w-0">
                  <p class="text-sm font-bold">{{ staffStr(product, 'name') }}</p>
                  <p v-if="skuLine(product)" class="text-[10px] text-muted-foreground">{{ skuLine(product) }}</p>
                </div>
              </div>
              <p class="min-w-0 grow text-xs text-muted-foreground">{{ supplierProductCategory(product) }}</p>
              <p
                class="w-35 text-right text-sm font-bold"
                :class="supplierStockWarn(supplierProductStock(product)) ? 'text-[#a45d12]' : ''"
              >
                {{ supplierProductStock(product) }} units
              </p>
              <div class="w-22.5 text-right">
                <Button
                  v-if="canWrite"
                  class="h-7.5 w-20 border-destructive text-xs font-bold text-destructive"
                  size="sm"
                  variant="outline"
                  type="button"
                  @click="unlink(supplierProductId(product))"
                >
                  Unlink
                </Button>
              </div>
            </div>
          </div>
        </template>
      </section>

      <Dialog v-model:open="linkOpen">
        <DialogContent class="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle class="text-lg font-bold">Link products</DialogTitle>
            <DialogDescription>Select one or more catalog products. Each link is saved together.</DialogDescription>
          </DialogHeader>
          <p v-if="linkError" class="text-sm text-destructive">{{ linkError }}</p>
          <div class="flex h-9 items-center gap-2 rounded border bg-page px-3 text-xs text-muted-foreground">
            <RiSearchLine class="size-3 shrink-0" />
            <Input
              v-model="pickerQ"
              class="h-8 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
              placeholder="Search product or SKU"
            />
          </div>
          <ul class="max-h-80 space-y-1 overflow-y-auto">
            <li v-if="!pickerRows.length" class="px-1 py-6 text-center text-sm text-muted-foreground">No products to link</li>
            <li v-for="item in pickerRows" :key="staffStr(item, 'id')">
              <label class="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-muted/50">
                <input
                  type="checkbox"
                  class="size-4 accent-primary"
                  :value="staffStr(item, 'id')"
                  v-model="selectedIds"
                />
                <img
                  v-if="supplierProductImageUrl(item)"
                  :src="supplierProductImageUrl(item)"
                  alt=""
                  class="size-10 shrink-0 rounded-md object-cover"
                />
                <span v-else class="size-10 shrink-0 rounded-md bg-soft" />
                <span class="min-w-0">
                  <span class="block text-sm font-bold">{{ staffStr(item, 'name') }}</span>
                  <span class="block text-[10px] text-muted-foreground">{{ skuLine(item) || supplierProductCategory(item) }}</span>
                </span>
              </label>
            </li>
          </ul>
          <DialogFooter>
            <Button variant="outline" type="button" @click="linkOpen = false">Cancel</Button>
            <Button class="font-bold" type="button" :disabled="!selectedIds.length" @click="linkSelected">
              Link {{ selectedIds.length || '' }} product{{ selectedIds.length === 1 ? '' : 's' }}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </template>
  </StaffLayout>
</template>
