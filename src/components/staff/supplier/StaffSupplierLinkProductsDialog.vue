<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffProducts, staffMutate } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import { useDebouncedSearch } from '@/composables/useDebouncedSearch'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand } from '@/lib/staff/product/staffProductIdentity'
import { staffProductsQuery } from '@/lib/staff/product/staffProductQuery'
import {
  linkableProducts,
  supplierProductCategory,
  supplierProductImageUrl,
  supplierProductVisibility,
} from '@/lib/staff/supplier/staffSupplierDetail'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { RiSearchLine } from '@remixicon/vue'
import { computed, ref, watch } from 'vue'

/** Product picker that `PUT`s supplier links. Resets selection when opened. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  supplierId: string
  linkedIds: string[]
}>()
const emit = defineEmits<{ saved: [] }>()

const { search: pickerQ, debouncedSearch: debouncedPickerQ, isSearching, trackFetching } =
  useDebouncedSearch()
const selectedIds = ref<string[]>([])
const linkError = ref<string | null>(null)
const pickerQuery = computed(() => staffProductsQuery({ q: debouncedPickerQ.value, page: 1 }))
const catalog = useReactiveQuery({
  queryKey: computed(() => ['staff-products-picker', pickerQuery.value]),
  queryFn: () => getStaffProducts(pickerQuery.value),
})
trackFetching(() => catalog.isFetching)
const pickerRows = computed(() => linkableProducts(staffRows(catalog.data?.items), props.linkedIds))

watch(open, (isOpen) => {
  if (!isOpen) return
  linkError.value = null
  pickerQ.value = ''
  selectedIds.value = []
})

function skuLine(product: StaffRow): string {
  const sku = staffStr(product, 'sku', '')
  const visibility = supplierProductVisibility(product)
  if (sku && sku !== '—' && visibility) return `${sku} · ${visibility}`
  if (sku && sku !== '—') return sku
  return visibility
}

/** Adds or removes a catalog product id from the picker selection. */
function toggleSelected(productId: string, checked: boolean | 'indeterminate'): void {
  if (checked === true) {
    if (!selectedIds.value.includes(productId)) selectedIds.value = [...selectedIds.value, productId]
    return
  }
  selectedIds.value = selectedIds.value.filter((id) => id !== productId)
}

async function linkSelected(): Promise<void> {
  if (!selectedIds.value.length) return
  linkError.value = null
  try {
    await Promise.all(
      selectedIds.value.map((productId) =>
        staffMutate(`/staff/products/${productId}/suppliers/${props.supplierId}`, 'PUT'),
      ),
    )
    toastSuccess('products-linked')
    open.value = false
    emit('saved')
  } catch (cause) {
    linkError.value = cause instanceof ApiError ? cause.message : 'Unable to link products.'
    toastFailure(cause, linkError.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">Link products</DialogTitle>
        <DialogDescription>Select one or more catalog products. Each link is saved together.</DialogDescription>
      </DialogHeader>
      <p v-if="linkError" class="text-sm text-destructive">{{ linkError }}</p>
      <div class="flex h-9 items-center gap-2 rounded border bg-page px-3 text-xs text-muted-foreground">
        <SearchBusyIcon v-if="isSearching" class="size-3" />
        <RiSearchLine v-else class="size-3 shrink-0" />
        <Input
          v-model="pickerQ"
          class="h-8 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
          placeholder="Search product or SKU"
          :aria-busy="isSearching"
        />
      </div>
      <ul class="max-h-80 space-y-1 overflow-y-auto">
        <li v-if="!pickerRows.length" class="px-1 py-6 text-center text-sm text-muted-foreground">No products to link</li>
        <li v-for="item in pickerRows" :key="staffStr(item, 'id')">
          <Label
            :for="`link-product-${staffStr(item, 'id')}`"
            class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 font-normal w-full"
          >
          <div class="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted/50 w-full">
            <Checkbox
              :id="`link-product-${staffStr(item, 'id')}`"
              :model-value="selectedIds.includes(staffStr(item, 'id'))"
              @update:model-value="toggleSelected(staffStr(item, 'id'), $event)"
            />
              <img
                v-if="supplierProductImageUrl(item)"
                :src="supplierProductImageUrl(item)"
                alt=""
                class="size-10 rounded-md object-cover"
              >
              <span v-else class="size-10 shrink-0 rounded-md bg-muted" />
              <span class="min-w-0">
                <span class="block text-sm font-bold">{{ staffStr(item, 'name') }}</span>
                <span v-if="staffProductBrand(item)" class="block text-[10px] uppercase tracking-wide text-muted-foreground">
                  {{ staffProductBrand(item) }}
                </span>
                <span class="block text-[10px] text-muted-foreground">{{ skuLine(item) || supplierProductCategory(item) }}</span>
              </span>
            </div>
          </Label>
        </li>
      </ul>
      <DialogFooter>
        <Button variant="outline" type="button" @click="open = false">Cancel</Button>
        <Button class="font-bold" type="button" :disabled="!selectedIds.length" @click="linkSelected">
          Link {{ selectedIds.length || '' }} product{{ selectedIds.length === 1 ? '' : 's' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
