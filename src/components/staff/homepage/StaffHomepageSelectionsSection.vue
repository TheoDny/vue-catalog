<script setup lang="ts">
/** Our selections editor: description, ordered product slots, and catalog picker. */
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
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
import { Separator } from '@/components/ui/separator'
import type { StaffRow } from '@/lib/staff/_shared/staffRecord'
import type { StaffProductPickerOption } from '@/lib/staff/product/staffProductIdentity'
import {
  HOMEPAGE_SLOT_LIMIT,
  homepageDragShouldStart,
  moveHomepageItem,
  SELECTIONS_DESCRIPTION_MAX,
} from '@/lib/staff/homepage/staffHomepage'
import { RiArrowDownSLine, RiCheckLine } from '@remixicon/vue'
import { ref } from 'vue'

const description = defineModel<string>('description', { required: true })
const selectedIds = defineModel<string[]>('selectedIds', { required: true })

defineProps<{
  pickerOptions: StaffProductPickerOption[]
  warnings: StaffRow[]
  productName: (productId: string) => string
  productBrand: (productId: string) => string
  productThumb: (productId: string) => string | undefined
  isProductDisplayable: (productId: string) => boolean
}>()

const addProduct = ref<StaffProductPickerOption | undefined>(undefined)
const productDragFrom = ref<number | null>(null)
const productDragOver = ref<number | null>(null)

function addSelection(): void {
  const id = addProduct.value?.value
  if (!id || selectedIds.value.includes(id) || selectedIds.value.length >= HOMEPAGE_SLOT_LIMIT) return
  selectedIds.value = [...selectedIds.value, id]
  addProduct.value = undefined
}

function removeSelection(index: number): void {
  selectedIds.value = selectedIds.value.filter((_, i) => i !== index)
}

function onProductDragStart(event: DragEvent, index: number): void {
  if (!homepageDragShouldStart(event)) return
  productDragFrom.value = index
}

function onProductDragOver(event: DragEvent, index: number): void {
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  productDragOver.value = index
}

function dropProduct(to: number): void {
  const from = productDragFrom.value
  productDragFrom.value = null
  productDragOver.value = null
  if (from == null) return
  selectedIds.value = moveHomepageItem(selectedIds.value, from, to)
}
</script>

<template>
  <section class="rounded-md border bg-soft p-4">
    <div class="flex items-start justify-between gap-3">
      <h2 class="text-lg font-bold">3. Our selections</h2>
      <span class="text-xs text-muted-foreground">{{ selectedIds.length }} / {{ HOMEPAGE_SLOT_LIMIT }} products</span>
    </div>

    <p class="mt-3 text-[10px] font-bold tracking-wide text-muted-foreground">
      DESCRIPTION · MAX {{ SELECTIONS_DESCRIPTION_MAX }} CHARACTERS
    </p>
    <Input v-model="description" class="mt-2 h-10" :maxlength="SELECTIONS_DESCRIPTION_MAX" />
    <p class="mt-1 text-right text-[9px] text-muted-foreground">{{ description.length }} / {{ SELECTIONS_DESCRIPTION_MAX }}</p>

    <p class="mt-3 text-[10px] font-bold tracking-wide text-muted-foreground">ORDERED PRODUCTS</p>
    <p
      v-for="(productId, index) in selectedIds"
      :key="productId"
      class="mt-2 flex min-h-11 items-center justify-between rounded-md border px-2 py-1 text-xs font-bold"
      :class="[
        isProductDisplayable(productId) ? 'bg-card' : 'bg-[#fff9ed] text-[#a45d12]',
        productDragOver === index ? 'ring-2 ring-primary' : '',
      ]"
      draggable="true"
      @dragstart="onProductDragStart($event, index)"
      @dragover="onProductDragOver($event, index)"
      @dragleave="productDragOver = productDragOver === index ? null : productDragOver"
      @drop.prevent="dropProduct(index)"
      @dragend="productDragFrom = null; productDragOver = null"
    >
      <span class="flex min-w-0 items-center gap-2">
        <button
          class="cursor-grab text-muted-foreground active:cursor-grabbing"
          type="button"
          data-drag-handle
          draggable="true"
          aria-label="Drag to reorder product"
          @dragstart="onProductDragStart($event, index)"
        >
          ≡
        </button>
        <span class="size-8 shrink-0 overflow-hidden rounded bg-muted">
          <img v-if="productThumb(productId)" :src="productThumb(productId)" alt="" class="size-full object-cover" draggable="false" />
        </span>
        <span class="min-w-0 truncate">
          <span class="block truncate">{{ productName(productId) }}</span>
          <span v-if="productBrand(productId)" class="block truncate text-[10px] uppercase tracking-wide text-muted-foreground">
            {{ productBrand(productId) }}
          </span>
        </span>
      </span>
      <span class="ml-2 flex shrink-0 items-center gap-2">
        <span v-if="!isProductDisplayable(productId)" class="text-[10px] font-bold">Not displayable</span>
        <Button
          size="sm"
          variant="ghost"
          class="h-7 px-2 text-[10px] font-bold text-destructive hover:bg-destructive/10 hover:text-destructive"
          type="button"
          @click="removeSelection(index)"
        >
          Remove
        </Button>
      </span>
    </p>
    <p v-if="warnings.length" class="mt-2 text-[10px] text-[#a45d12]">
      Staff warning: a configured product is no longer displayable on Home.
    </p>
    <p v-if="!selectedIds.length" class="mt-2 text-[10px] text-muted-foreground">
      Empty Our selections: heading stays and offers a route to the complete catalog.
    </p>

    <div v-if="selectedIds.length < HOMEPAGE_SLOT_LIMIT" class="mt-3 flex gap-2">
      <div class="min-w-0 flex-1">
        <Combobox v-model="addProduct" by="value" :disabled="!pickerOptions.length">
          <ComboboxAnchor as-child>
            <ComboboxTrigger as-child>
              <Button
                variant="outline"
                class="h-9 w-full justify-between text-left text-sm font-normal"
                type="button"
                :disabled="!pickerOptions.length"
                :aria-label="addProduct?.label ?? 'Add product'"
              >
                <span :class="addProduct ? '' : 'text-muted-foreground'">
                  {{ addProduct?.label ?? (pickerOptions.length ? 'Add product' : 'No products left to add') }}
                </span>
                <RiArrowDownSLine class="text-muted-foreground" />
              </Button>
            </ComboboxTrigger>
          </ComboboxAnchor>
          <ComboboxList align="start">
            <ComboboxInput placeholder="Search products…" />
            <Separator class="my-1.5" />
            <ComboboxViewport>
              <ComboboxEmpty>No matches</ComboboxEmpty>
              <ComboboxGroup>
                <ComboboxItem v-for="item in pickerOptions" :key="item.value" :value="item" class="items-center py-1.5">
                  <StaffProductIdentity :name="item.label" :brand="item.brand" :image-url="item.imageUrl" />
                  <ComboboxItemIndicator>
                    <RiCheckLine />
                  </ComboboxItemIndicator>
                </ComboboxItem>
              </ComboboxGroup>
            </ComboboxViewport>
          </ComboboxList>
        </Combobox>
      </div>
      <Button class="h-9 shrink-0 font-bold" size="sm" type="button" :disabled="!addProduct" @click="addSelection">
        Add
      </Button>
    </div>
  </section>
</template>
