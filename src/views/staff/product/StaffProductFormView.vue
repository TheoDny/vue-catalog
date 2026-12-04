<script setup lang="ts">
import { ApiError } from '@/api/errors'
import {
    getStaffCategories,
    getStaffProduct,
    getStaffSuppliers,
    getStaffVatRates,
    reorderStaffProductImages,
    staffMutate,
    uploadStaffProductImage,
} from '@/api/staff'
import ProductDescriptionEditor from '@/components/staff/ProductDescriptionEditor.vue'
import StaffProductImages from '@/components/staff/StaffProductImages.vue'
import { Button } from '@/components/ui/button'
import {
    Combobox,
    ComboboxAnchor,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxList,
    ComboboxTrigger,
    ComboboxViewport,
} from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { confirm } from '@/lib/confirm'
import {
    DESCRIPTION_PLAIN_MAX,
    descriptionPlainText,
    isDescriptionPlainLengthValid,
    sanitizeDescriptionHtml,
} from '@/lib/storefront/productHtml'
import { canWriteStaffCatalog } from '@/lib/staff/_shared/staffNav'
import { staffList, staffNum, staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { categoryLevelMeta, categoryPath } from '@/lib/staff/category/staffCategoryTree'
import {
    categoryLeafGroups,
    categoryLeafOptions,
    needsImageOrderPut,
    planImageSave,
    planSupplierSave,
    publishRequirementsMet,
    revokeDraftImageUrl,
    serverImagesToDraft,
    type DraftProductImage,
} from '@/lib/staff/product/staffProductForm'
import { supplierInitials, supplierTone } from '@/lib/staff/supplier/staffSuppliers'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/vue'
import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

type LinkSupplierOption = { value: string; label: string }

const SKU = /^[A-Za-z0-9._-]{1,64}$/
const session = useSessionStore()
const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.productId ?? ''))
const isNew = computed(() => route.path.endsWith('/new'))
const canWriteSuppliers = computed(() => canWriteStaffCatalog(session.me?.role))
const query = useReactiveQuery({
  queryKey: computed(() => ['staff-product', id.value]),
  queryFn: () => getStaffProduct(id.value),
  enabled: computed(() => !isNew.value),
})
const vat = useReactiveQuery({ queryKey: ['vat-rates'], queryFn: getStaffVatRates })
const categories = useReactiveQuery({ queryKey: ['staff-categories'], queryFn: getStaffCategories })
const suppliers = useReactiveQuery({ queryKey: ['staff-suppliers'], queryFn: () => getStaffSuppliers() })
const form = reactive({
  name: '',
  sku: '',
  brand: '',
  priceTtc: 0,
  descriptionHtml: '',
  vatRateId: '',
  categoryId: '',
  version: 1,
})
const publishError = ref<string | null>(null)
const descriptionError = ref<string | null>(null)
const linkSupplier = ref<LinkSupplierOption | undefined>()
const loadedId = ref('')
const draftImages = ref<DraftProductImage[]>([])
const draftSuppliers = ref<StaffRow[]>([])
const draftPublished = ref(false)
const originalImageIds = ref<string[]>([])
const originalSupplierIds = ref<string[]>([])
const serverPublished = ref(false)
const productRow = computed(() => (query.data ?? {}) as StaffRow)
const published = computed(() => draftPublished.value)
const descriptionPlainCount = computed(() => descriptionPlainText(form.descriptionHtml).length)
const categoryRoots = computed(() => staffRows(categories.data?.items))
const leafOptions = computed(() => categoryLeafOptions(categoryRoots.value))
const leafGroups = computed(() => categoryLeafGroups(leafOptions.value))
const selectedLeaf = computed(() => leafOptions.value.find((option) => option.id === form.categoryId))
const selectedCategoryPath = computed(() => categoryPath(categoryRoots.value, form.categoryId))
const linkedSuppliers = computed(() => draftSuppliers.value)
const linkedSupplierIds = computed(() => new Set(linkedSuppliers.value.map((item) => staffStr(item, 'id'))))
const linkableSupplierOptions = computed((): LinkSupplierOption[] =>
  staffRows(suppliers.data?.items)
    .filter((item) => !linkedSupplierIds.value.has(staffStr(item, 'id')))
    .map((item) => ({ value: staffStr(item, 'id'), label: staffStr(item, 'name') })),
)
const vatOptions = computed(() => {
  const items = staffRows(vat.data?.items)
  return items.filter((item) => item.active !== false || staffStr(item, 'id') === form.vatRateId)
})

function vatRateLabel(item: StaffRow): string {
  return `${staffStr(item, 'name')} · ${staffNum(item, 'percentage') || staffNum(item, 'rate')}%`
}
const visibilityReady = computed(() => publishRequirementsMet(draftImages.value.length, form.categoryId))

function supplierRowsFromProduct(row: StaffRow): StaffRow[] {
  const fromSuppliers = staffList(row, 'suppliers')
  return fromSuppliers.length ? fromSuppliers : staffList(row, 'linkedSuppliers')
}

function hydrate(row: StaffRow): void {
  draftImages.value.forEach(revokeDraftImageUrl)
  form.name = staffStr(row, 'name', '')
  form.sku = staffStr(row, 'sku', '')
  form.brand = staffStr(row, 'brand', '')
  form.priceTtc = staffNum(row, 'priceTtc')
  form.descriptionHtml = staffStr(row, 'descriptionHtml', '')
  form.vatRateId = staffStr(row, 'vatRateId', staffStr(row, 'vatId', ''))
  form.categoryId = staffStr(row, 'categoryId', '')
  form.version = staffNum(row, 'version') || 1
  const images = serverImagesToDraft(staffList(row, 'images'))
  draftImages.value = images
  originalImageIds.value = images.map((image) => image.id).filter((imageId): imageId is string => Boolean(imageId))
  const suppliers = supplierRowsFromProduct(row)
  draftSuppliers.value = suppliers
  originalSupplierIds.value = suppliers.map((item) => staffStr(item, 'id')).filter(Boolean)
  serverPublished.value = row.published === true
  draftPublished.value = serverPublished.value
  loadedId.value = staffStr(row, 'id', '')
}

watch(
  () => query.data,
  (data) => {
    if (!data) return
    const row = data as StaffRow
    if (staffStr(row, 'id') === loadedId.value) return
    hydrate(row)
  },
)

onUnmounted(() => {
  draftImages.value.forEach(revokeDraftImageUrl)
})

async function persistImages(productId: string): Promise<void> {
  const plan = planImageSave(originalImageIds.value, draftImages.value)
  for (const imageId of plan.deleteIds) {
    await staffMutate(`/staff/products/${productId}/images/${imageId}`, 'DELETE')
  }
  const finalIds: string[] = []
  for (const item of draftImages.value) {
    if (item.file instanceof File) {
      const created = await uploadStaffProductImage(productId, item.file)
      const createdId = staffStr(created as StaffRow, 'id', '')
      if (createdId && createdId !== '—') finalIds.push(createdId)
      continue
    }
    if (item.id) finalIds.push(item.id)
  }
  if (needsImageOrderPut(originalImageIds.value, plan.deleteIds, finalIds)) {
    await reorderStaffProductImages(productId, finalIds)
  }
  originalImageIds.value = finalIds
  draftImages.value = draftImages.value.map((item, index) => ({
    key: item.key,
    id: finalIds[index],
    url: item.url,
    fileName: item.fileName,
    sizeBytes: item.sizeBytes,
    width: item.width,
    height: item.height,
  }))
}

async function persistSuppliers(productId: string): Promise<void> {
  const nextIds = draftSuppliers.value.map((item) => staffStr(item, 'id')).filter(Boolean)
  const plan = planSupplierSave(originalSupplierIds.value, nextIds)
  for (const supplierId of plan.linkIds) {
    await staffMutate(`/staff/products/${productId}/suppliers/${supplierId}`, 'PUT')
  }
  for (const supplierId of plan.unlinkIds) {
    await staffMutate(`/staff/products/${productId}/suppliers/${supplierId}`, 'DELETE')
  }
  originalSupplierIds.value = nextIds
}

async function persistVisibility(productId: string, version: number): Promise<void> {
  publishError.value = null
  if (draftPublished.value === serverPublished.value) return
  try {
    if (draftPublished.value) {
      await staffMutate(`/staff/products/${productId}/publish`, 'POST', { version })
    } else {
      await staffMutate(`/staff/products/${productId}/unpublish`, 'POST', { version })
    }
  } catch (cause) {
    publishError.value = cause instanceof ApiError ? cause.message : 'Unable to update catalog visibility.'
    toastFailure(cause, publishError.value)
    throw cause
  }
}

async function save(): Promise<void> {
  descriptionError.value = null
  if (form.priceTtc <= 0) return
  const descriptionHtml = sanitizeDescriptionHtml(form.descriptionHtml)
  if (!isDescriptionPlainLengthValid(descriptionHtml)) {
    descriptionError.value = `Description must be 1–${DESCRIPTION_PLAIN_MAX} plain-text characters.`
    return
  }
  try {
    if (isNew.value) {
      if (!SKU.test(form.sku.trim())) return
      const created = await staffMutate<{ id: string }>('/staff/products', 'POST', {
        sku: form.sku.trim(),
        name: form.name,
        brand: form.brand,
        priceTtc: form.priceTtc,
        vatRateId: form.vatRateId,
        categoryId: form.categoryId,
        descriptionHtml,
      })
      await persistImages(created.id)
      await persistSuppliers(created.id)
      toastSuccess('product-created')
      await router.push(`/staff/products/${created.id}`)
      return
    }
    await persistImages(id.value)
    const patched = await staffMutate<StaffRow>(`/staff/products/${id.value}`, 'PATCH', {
      name: form.name,
      brand: form.brand,
      priceTtc: form.priceTtc,
      vatRateId: form.vatRateId,
      categoryId: form.categoryId,
      descriptionHtml,
      version: form.version,
    })
    form.version = staffNum(patched, 'version') || form.version
    await persistSuppliers(id.value)
    try {
      await persistVisibility(id.value, form.version)
    } catch {
      return
    }
    toastSuccess('product-updated')
    loadedId.value = ''
    await query.refetch()
  } catch (cause) {
    toastFailure(cause, isNew.value ? 'Unable to create product.' : 'Unable to save product.')
  }
}

function linkSelectedSupplier(): void {
  const option = linkSupplier.value
  if (!option) return
  draftSuppliers.value = [...draftSuppliers.value, { id: option.value, name: option.label }]
  linkSupplier.value = undefined
}

async function unlinkSupplier(supplier: StaffRow): Promise<void> {
  const supplierId = staffStr(supplier, 'id')
  const name = staffStr(supplier, 'name', 'this supplier')
  const ok = await confirm({
    title: `Unlink ${name}?`,
    description: `Unlinking ${name} removes future supplier coverage. Restock history remains unchanged and keeps the supplier name snapshot.`,
    confirmLabel: 'Unlink',
    cancelLabel: 'Keep linked',
  })
  if (!ok) return
  draftSuppliers.value = draftSuppliers.value.filter((item) => staffStr(item, 'id') !== supplierId)
}
</script>

<template>
  <StaffResourceView
    :title="isNew ? 'New product' : 'Edit product'"
    :subtitle="isNew ? 'Create starts hidden with stock 0 and an editable SKU. Employee and higher roles can edit.' : `${form.name || 'Product'} · Employee and higher roles can edit`"
    :loading="query.isPending && !isNew"
  >
    <template #actions>
      <div class="flex gap-3">
        <Button variant="outline" class="h-10 font-bold" as-child>
          <RouterLink to="/staff/stock">Cancel</RouterLink>
        </Button>
        <Button class="h-10 font-bold" type="submit" form="product-form">Save changes</Button>
      </div>
    </template>
    <form id="product-form" class="grid gap-4 lg:grid-cols-5" @submit.prevent="save">
      <section class="rounded-lg border bg-card p-5 lg:col-span-3">
        <div class="flex flex-row gap-x-3">
          <h2 class="text-lg font-bold">Product details</h2>
          <p v-if="!isNew && !published" class="mt-2 text-sm font-bold text-muted-foreground">Hidden on the storefront</p>
        </div>
        <Label class="mt-4 block text-[10px] font-bold">NAME *</Label>
        <Input v-model="form.name" class="mt-2 h-10" required />
        <div class="mt-4 grid gap-3 md:grid-cols-3">
          <div>
            <Label class="text-[10px] font-bold">BRAND</Label>
            <Input v-model="form.brand" class="mt-2 h-10" />
          </div>
          <div>
            <Label class="text-[10px] font-bold">TTC PRICE *</Label>
            <Input v-model.number="form.priceTtc" class="mt-2 h-10" type="number" min="0.01" step="0.01" />
            <p class="mt-1 text-[10px] text-muted-foreground">Must be greater than €0.</p>
          </div>
          <div>
            <Label class="text-[10px] font-bold">ACTIVE VAT *</Label>
            <Select v-model="form.vatRateId" required>
              <SelectTrigger class="mt-2  w-full" size="lg">
                <SelectValue placeholder="Select a rate" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  <SelectItem  
                    v-for="item in vatOptions" 
                    :key="staffStr(item, 'id')" 
                    :value="staffStr(item, 'id')"
                    class="m-0"
                  >
                    {{ vatRateLabel(item) }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Label class="mt-4 block text-[10px] font-bold">CATEGORY *</Label>
        <Select v-model="form.categoryId" required>
          <SelectTrigger class="mt-2 h-auto min-h-10 w-full items-start py-2 text-left text-sm">
            <SelectValue placeholder="Choose a level-3 leaf">
              <span v-if="selectedLeaf" class="flex min-w-0 flex-col">
                <span class="font-medium">{{ selectedLeaf.leaf }}</span>
                <span class="text-[10px] text-muted-foreground">{{ selectedLeaf.top }} › {{ selectedLeaf.mid }}</span>
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent class="max-h-80" position="popper">
            <SelectGroup v-for="group in leafGroups" :key="group.top">
              <SelectLabel class="text-[10px] font-bold tracking-wide text-primary">{{ group.top }}</SelectLabel>
              <SelectItem v-for="option in group.options" :key="option.id" :value="option.id">
                <span class="flex min-w-0 flex-col py-0.5">
                  <span>{{ option.leaf }}</span>
                  <span class="text-[10px] text-muted-foreground">{{ option.top }} › {{ option.mid }}</span>
                </span>
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <div v-if="selectedCategoryPath.length" class="mt-2 flex flex-wrap items-center gap-1.5">
          <template v-for="(node, depth) in selectedCategoryPath" :key="staffStr(node, 'id')">
            <span v-if="depth" class="text-[10px] text-muted-foreground">›</span>
            <span
              class="inline-flex h-6 items-center rounded px-2 text-[10px] font-bold"
              :class="categoryLevelMeta[Math.min(depth, 2)]?.badgeClass"
            >
              {{ staffStr(node, 'name') }}
            </span>
          </template>
        </div>
        <p class="mt-2 text-[10px] text-muted-foreground">Choose exactly one level-3 leaf category.</p>
        <div class="mt-4 flex items-center justify-between">
          <Label class="text-[10px] font-bold">DESCRIPTION *</Label>
        </div>
        <div class="mt-2">
          <ProductDescriptionEditor v-model="form.descriptionHtml" />
        </div>
        <p
          class="mt-2 text-[10px]"
          :class="descriptionPlainCount > DESCRIPTION_PLAIN_MAX || descriptionError ? 'text-destructive' : 'text-muted-foreground'"
        >
          {{ descriptionError || `${descriptionPlainCount} / ${DESCRIPTION_PLAIN_MAX} plain-text characters` }}
        </p>
      </section>
      <section class="space-y-4 lg:col-span-2">
        <div class="rounded-lg border bg-card p-5">
          <h2 class="text-lg font-bold">Catalog &amp; stock</h2>
          <template v-if="!isNew">
            <p class="mt-4 text-[10px] font-bold text-muted-foreground">EXACT STOCK · READ-ONLY</p>
            <p class="mt-2 text-3xl font-bold">{{ staffNum(productRow, 'stockQuantity') }} units</p>
            <p class="mt-2 text-[10px] text-muted-foreground">Stock changes only through restocks and sales.</p>
          </template>
          <p v-else class="mt-4 text-xs text-muted-foreground">Create starts hidden with stock 0.</p>
          <p class="mt-5 text-xs font-bold">CATALOG VISIBILITY</p>
          <p class="mt-3 text-sm font-bold">{{ isNew || !published ? 'Hidden from catalog' : 'Visible in catalog' }}</p>
          <p
            class="mt-3 text-xs font-bold"
            :class="visibilityReady ? 'text-primary' : 'text-[#a45d12]'"
          >
            {{ visibilityReady ? 'Visibility requirement met' : 'Need a leaf category and at least one image' }}
          </p>
          <p class="mt-1 text-[10px] text-muted-foreground">At least one image is required when visibility is on.</p>
          <p v-if="publishError" class="mt-2 text-sm text-destructive">{{ publishError }}</p>
          <div v-if="!isNew" class="mt-4 flex flex-col gap-2">
            <Button v-if="!published" type="button" class="font-bold" @click="draftPublished = true">Make visible</Button>
            <Button v-else type="button" variant="outline" class="font-bold" @click="draftPublished = false">Hide from catalog</Button>
            <p class="text-xs text-muted-foreground">
              Unpublish hides the product. Unpaid PREORDER pay fails until republished. Stock 0 is allowed.
            </p>
          </div>
          <div class="mt-5 flex justify-between">
            <p class="text-[10px] font-bold text-muted-foreground">PRODUCT ID</p>
            <p class="text-xs font-bold">{{ isNew ? 'Assigned on save' : staffStr(productRow, 'id') }}</p>
          </div>
          <div class="mt-3">
            <div class="flex items-center justify-between gap-3">
              <p class="text-[10px] font-bold text-muted-foreground">SKU · REQUIRED / UNIQUE</p>
              <Input
                v-if="isNew"
                v-model="form.sku"
                class="h-8 max-w-40 text-right text-xs font-bold"
                pattern="[A-Za-z0-9._-]{1,64}"
                required
              />
              <p v-else class="text-xs font-bold">{{ form.sku }}</p>
            </div>
            <p class="mt-2 text-[10px] text-[#a45d12]">Immutable after product creation</p>
            <p class="mt-1 text-[9px] text-muted-foreground">Creation requires an unused SKU; edit view is read-only.</p>
          </div>
        </div>
        <div class="rounded-lg border bg-card p-5">
          <h2 class="text-lg font-bold">Suppliers</h2>
          <p class="mt-1 text-xs text-muted-foreground">Coverage for restocks. Employee can view; Manager+ can link.</p>
          <p v-if="!linkedSuppliers.length" class="mt-3 text-sm text-muted-foreground">No supplier linked yet.</p>
          <ul v-else class="mt-3 space-y-2">
            <li
              v-for="(item, index) in linkedSuppliers"
              :key="staffStr(item, 'id')"
              class="flex items-center gap-3 rounded-md border px-3 py-2"
            >
              <span
                class="flex size-9 shrink-0 items-center justify-center rounded-md text-xs font-bold"
                :class="supplierTone(index).avatar"
              >
                {{ supplierInitials(staffStr(item, 'name')) }}
              </span>
              <div class="min-w-0 grow">
                <RouterLink
                  class="block truncate text-sm font-bold text-primary"
                  :to="`/staff/suppliers/${staffStr(item, 'id')}`"
                >
                  {{ staffStr(item, 'name') }}
                </RouterLink>
                <p class="text-[10px] text-muted-foreground">Open supplier detail</p>
              </div>
              <Button
                v-if="canWriteSuppliers"
                size="sm"
                variant="ghost"
                class="text-destructive"
                type="button"
                @click="unlinkSupplier(item)"
              >
                Unlink
              </Button>
            </li>
          </ul>
          <div v-if="canWriteSuppliers" class="mt-4 flex gap-2">
            <div class="min-w-0 flex-1">
            <Combobox v-model="linkSupplier" by="value" :disabled="!linkableSupplierOptions.length">
              <ComboboxAnchor as-child>
                <ComboboxTrigger as-child>
                  <Button
                    variant="outline"
                    class="h-9 w-full justify-between text-left text-sm font-normal"
                    type="button"
                    :disabled="!linkableSupplierOptions.length"
                    :aria-label="linkSupplier?.label ?? (linkableSupplierOptions.length ? 'Choose a supplier' : 'No suppliers left to link')"
                  >
                    <span :class="linkSupplier ? '' : 'text-muted-foreground'">
                      {{ linkSupplier?.label ?? (linkableSupplierOptions.length ? 'Choose a supplier' : 'No suppliers left to link') }}
                    </span>
                    <RiArrowDownSLine class="text-muted-foreground" />
                  </Button>
                </ComboboxTrigger>
              </ComboboxAnchor>
              <ComboboxList align="start" >
                <ComboboxInput placeholder="Search suppliers…" />
                <Separator class="my-1.5" />
                <ComboboxViewport>
                  <ComboboxEmpty>No matches</ComboboxEmpty>
                  <ComboboxGroup>
                    <ComboboxItem v-for="item in linkableSupplierOptions" :key="item.value" :value="item">
                      <span class="truncate">{{ item.label }}</span>
                      <ComboboxItemIndicator>
                        <RiCheckLine />
                      </ComboboxItemIndicator>
                    </ComboboxItem>
                  </ComboboxGroup>
                </ComboboxViewport>
              </ComboboxList>
            </Combobox>
            </div>
            <Button size="sm" class="h-9 font-bold" type="button" :disabled="!linkSupplier" @click="linkSelectedSupplier">
              Link
            </Button>
          </div>
        </div>
      </section>
      <div class="lg:col-span-5">
        <StaffProductImages v-model="draftImages" />
      </div>
    </form>
  </StaffResourceView>
</template>
