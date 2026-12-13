<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffProducts } from '@/api/staff'
import SearchBusyIcon from '@/components/staff/SearchBusyIcon.vue'
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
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
import {
  staffProductBrand,
  staffProductName,
  staffProductsExcluding,
  staffProductThumbUrl,
} from '@/lib/staff/product/staffProductIdentity'
import { staffProductsQuery } from '@/lib/staff/product/staffProductQuery'
import { toastFailure } from '@/lib/toasts'
import { RiSearchLine } from '@remixicon/vue'
import { computed, ref, watch } from 'vue'

/** Searchable multi-select catalog picker. Parent `submit` persists the ids. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  excludedIds: string[]
  title: string
  description: string
  confirmVerb: string
  emptyLabel: string
  submitErrorFallback: string
  submit: (ids: string[]) => Promise<void>
  supplier?: string
  searchPlaceholder?: string
  hint?: (product: StaffRow) => string
}>()

const { search: pickerQ, debouncedSearch: debouncedPickerQ, isSearching, trackFetching } =
  useDebouncedSearch()
const selectedIds = ref<string[]>([])
const submitError = ref<string | null>(null)
const pickerQuery = computed(() =>
  staffProductsQuery({ q: debouncedPickerQ.value, page: 1, supplier: props.supplier }),
)
const catalog = useReactiveQuery({
  queryKey: computed(() => ['staff-products-picker', pickerQuery.value]),
  queryFn: () => getStaffProducts(pickerQuery.value),
})
trackFetching(() => catalog.isFetching)
const pickerRows = computed(() => staffProductsExcluding(staffRows(catalog.data?.items), props.excludedIds))

watch(open, (isOpen) => {
  if (!isOpen) return
  submitError.value = null
  pickerQ.value = ''
  selectedIds.value = []
})

function rowHint(product: StaffRow): string {
  if (props.hint) return props.hint(product)
  const sku = staffStr(product, 'sku', '')
  return sku && sku !== '—' ? `SKU ${sku}` : ''
}

/** Adds or removes a catalog product id from the picker selection. */
function toggleSelected(productId: string, checked: boolean | 'indeterminate'): void {
  if (checked === true) {
    if (!selectedIds.value.includes(productId)) selectedIds.value = [...selectedIds.value, productId]
    return
  }
  selectedIds.value = selectedIds.value.filter((id) => id !== productId)
}

async function confirm(): Promise<void> {
  if (!selectedIds.value.length) return
  submitError.value = null
  try {
    await props.submit(selectedIds.value)
    open.value = false
  } catch (cause) {
    submitError.value = cause instanceof ApiError ? cause.message : props.submitErrorFallback
    toastFailure(cause, submitError.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <p v-if="submitError" class="text-sm text-destructive">{{ submitError }}</p>
      <div class="flex h-9 items-center gap-2 rounded border bg-page px-3 text-xs text-muted-foreground">
        <SearchBusyIcon v-if="isSearching" class="size-3" />
        <RiSearchLine v-else class="size-3 shrink-0" />
        <Input
          v-model="pickerQ"
          class="h-8 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
          :placeholder="searchPlaceholder ?? 'Search product or SKU'"
          :aria-busy="isSearching"
        />
      </div>
      <ul class="max-h-80 space-y-1 overflow-y-auto">
        <li v-if="!pickerRows.length" class="px-1 py-6 text-center text-sm text-muted-foreground">{{ emptyLabel }}</li>
        <li v-for="item in pickerRows" :key="staffStr(item, 'id')">
          <Label
            :for="`pick-product-${staffStr(item, 'id')}`"
            class="flex min-w-0 w-full flex-1 cursor-pointer items-center gap-3 font-normal"
          >
            <div class="flex w-full items-center gap-3 rounded-md px-2 py-2 hover:bg-muted/50">
              <Checkbox
                :id="`pick-product-${staffStr(item, 'id')}`"
                :model-value="selectedIds.includes(staffStr(item, 'id'))"
                @update:model-value="toggleSelected(staffStr(item, 'id'), $event)"
              />
              <StaffProductIdentity
                :name="staffProductName(item)"
                :brand="staffProductBrand(item)"
                :image-url="staffProductThumbUrl(item)"
                :hint="rowHint(item)"
              />
            </div>
          </Label>
        </li>
      </ul>
      <DialogFooter>
        <Button variant="outline" type="button" @click="open = false">Cancel</Button>
        <Button class="font-bold" type="button" :disabled="!selectedIds.length" @click="confirm">
          {{ confirmVerb }} {{ selectedIds.length || '' }} product{{ selectedIds.length === 1 ? '' : 's' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
