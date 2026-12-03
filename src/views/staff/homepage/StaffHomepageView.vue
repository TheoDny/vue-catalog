<script setup lang="ts">
import { getStaffHomepage, getStaffProducts, reorderHomepageCarousel, staffMutate, uploadHomepageSlide } from '@/api/staff'
import { getHome } from '@/api/storefront'
import HomePage from '@/components/storefront/HomePage.vue'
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
import { Separator } from '@/components/ui/separator'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { isValidHomepageHref } from '@/lib/storefront/homepageHref'
import { HOMEPAGE_PREVIEW_DESKTOP_WIDTH, homepagePreviewHome, homepagePreviewImageUrl, homepagePreviewScale } from '@/lib/storefront/homepagePreview'
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
  HOMEPAGE_SLOT_LIMIT,
  homepageCarouselItems,
  homepageDragShouldStart,
  homepageSelectionItems,
  homepageSelectionsDescription,
  homepageWarnings,
  isSelectionDisplayable,
  mergeHomepageOrder,
  moveHomepageItem,
  selectionProductId,
  SELECTIONS_DESCRIPTION_MAX,
  slideFileName
} from '@/lib/staff/homepage/staffHomepage'
import { toastSuccess } from '@/lib/toasts'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { RiAddLine, RiArrowDownSLine, RiCheckLine, RiImageAddLine } from '@remixicon/vue'
import { useResizeObserver } from '@vueuse/core'
import { computed, onMounted, ref, watch } from 'vue'

const query = useReactiveQuery({ queryKey: ['staff-homepage'], queryFn: getStaffHomepage })
const products = useReactiveQuery({ queryKey: ['staff-products-picker'], queryFn: () => getStaffProducts('?page=1') })
const publicHome = useReactiveQuery({ queryKey: ['home'], queryFn: getHome })
const row = computed(() => (query.data ?? {}) as StaffRow)
const version = computed(() => staffNum(row.value, 'version') || 1)
const slides = computed(() => homepageCarouselItems(row.value))
const selectionRows = computed(() => homepageSelectionItems(row.value))
const warnings = computed(() => homepageWarnings(row.value))
const description = ref('')
const href = ref('/catalog')
const file = ref<File | null>(null)
const fileKey = ref(0)
const addProduct = ref<{ value: string; label: string } | undefined>(undefined)
const selectedIds = ref<string[]>([])
const slideIds = ref<string[]>([])
const hrefError = ref<string | null>(null)
const editingSlideId = ref<string | null>(null)
const editingHref = ref('')
const addingSlide = ref(false)
const saving = ref(false)
const slideDragFrom = ref<number | null>(null)
const slideDragOver = ref<number | null>(null)
const productDragFrom = ref<number | null>(null)
const productDragOver = ref<number | null>(null)

const pickerOptions = computed(() =>
  (products.data?.items ?? [])
    .filter((item) => !selectedIds.value.includes(String(item.id)))
    .map((item) => ({ value: String(item.id), label: String(item.name ?? item.id) })),
)

const orderedSlides = computed(() => {
  const byId = new Map(slides.value.map((slide) => [staffStr(slide, 'id'), slide]))
  return slideIds.value.map((id) => byId.get(id)).filter((slide): slide is StaffRow => Boolean(slide))
})

watch(
  () => query.data,
  (data) => {
    if (!data) return
    const next = data as StaffRow
    description.value = homepageSelectionsDescription(next)
    selectedIds.value = homepageSelectionItems(next)
      .map(selectionProductId)
      .filter((id) => id !== '—')
    slideIds.value = mergeHomepageOrder(
      slideIds.value,
      homepageCarouselItems(next)
        .map((slide) => staffStr(slide, 'id', ''))
        .filter((id) => id && id !== '—'),
    )
  },
  { immediate: true },
)

function isProductDisplayable(productId: string): boolean {
  const item = selectionRows.value.find((row) => selectionProductId(row) === productId)
  return item ? isSelectionDisplayable(item) : true
}

function productName(productId: string): string {
  const item = products.data?.items.find((row) => String(row.id) === productId)
  return String(item?.name ?? productId)
}

const previewFrame = ref<HTMLElement | null>(null)
const previewScale = ref(1)

function updatePreviewScale(): void {
  previewScale.value = homepagePreviewScale(previewFrame.value?.clientWidth ?? 0)
}

onMounted(updatePreviewScale)
useResizeObserver(previewFrame, updatePreviewScale)

const previewHome = computed(() =>
  homepagePreviewHome({
    categories: publicHome.data?.topLevelCategories ?? [],
    slides: orderedSlides.value,
    description: description.value,
    selectedIds: selectedIds.value,
    isDisplayable: isProductDisplayable,
    productById: (id) => {
      const fromPicker = products.data?.items.find((row) => String(row.id) === id)
      const published = publicHome.data?.selections.products.find((product) => product.id === id)
      const fromSelection = selectionRows.value.find((row) => selectionProductId(row) === id)
      if (!fromPicker && !published && !fromSelection) return undefined
      const publishedRow = published
        ? {
            id: published.id,
            name: published.name,
            brand: published.brand,
            priceTtc: published.priceTtc,
            primaryImageUrl: published.primaryImageUrl ?? published.imageUrl,
            stockQuantity: published.stockQuantity,
          }
        : undefined
      const row: StaffRow = { ...(fromSelection ?? {}), ...(publishedRow ?? {}), ...(fromPicker ?? {}), id }
      const image =
        homepagePreviewImageUrl(fromPicker) ??
        homepagePreviewImageUrl(publishedRow) ??
        homepagePreviewImageUrl(fromSelection)
      if (image) row.primaryImageUrl = image
      return row
    },
  }),
)

async function addSlide(): Promise<void> {
  hrefError.value = null
  if (!file.value) {
    hrefError.value = 'Choose a JPEG, PNG, or WebP image.'
    return
  }
  if (!isValidHomepageHref(href.value)) {
    hrefError.value = 'Use an internal path such as /catalog?category=audio.'
    return
  }
  saving.value = true
  try {
    await uploadHomepageSlide(file.value, href.value.trim())
    toastSuccess('saved')
    file.value = null
    fileKey.value += 1
    href.value = '/catalog'
    addingSlide.value = false
    await query.refetch()
  } finally {
    saving.value = false
  }
}

function startEditHref(slide: StaffRow): void {
  editingSlideId.value = staffStr(slide, 'id')
  editingHref.value = staffStr(slide, 'href', '/')
  hrefError.value = null
}

async function saveHref(): Promise<void> {
  const itemId = editingSlideId.value
  if (!itemId) return
  if (!isValidHomepageHref(editingHref.value)) {
    hrefError.value = 'Use an internal path such as /catalog?category=audio.'
    return
  }
  saving.value = true
  try {
    await staffMutate(`/staff/homepage/carousel/${itemId}`, 'PATCH', { href: editingHref.value.trim() })
    toastSuccess('saved')
    editingSlideId.value = null
    hrefError.value = null
    await query.refetch()
  } finally {
    saving.value = false
  }
}

async function removeSlide(itemId: string): Promise<void> {
  saving.value = true
  try {
    await staffMutate(`/staff/homepage/carousel/${itemId}`, 'DELETE')
    if (editingSlideId.value === itemId) editingSlideId.value = null
    await query.refetch()
  } finally {
    saving.value = false
  }
}

async function saveSelections(): Promise<void> {
  saving.value = true
  try {
    if (slideIds.value.length) {
      await reorderHomepageCarousel(slideIds.value)
    }
    await staffMutate('/staff/homepage', 'PATCH', {
      version: version.value,
      selectionsDescription: description.value.slice(0, SELECTIONS_DESCRIPTION_MAX),
    })
    await staffMutate('/staff/homepage/selections', 'PUT', {
      version: version.value,
      productIds: selectedIds.value.slice(0, HOMEPAGE_SLOT_LIMIT),
    })
    toastSuccess('saved')
    await query.refetch()
  } finally {
    saving.value = false
  }
}

function addSelection(): void {
  const id = addProduct.value?.value
  if (!id || selectedIds.value.includes(id) || selectedIds.value.length >= HOMEPAGE_SLOT_LIMIT) return
  selectedIds.value.push(id)
  addProduct.value = undefined
}

function onSlideDragStart(event: DragEvent, index: number): void {
  if (!homepageDragShouldStart(event)) return
  slideDragFrom.value = index
}

function onSlideDragOver(event: DragEvent, index: number): void {
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  slideDragOver.value = index
}

function dropSlide(to: number): void {
  const from = slideDragFrom.value
  slideDragFrom.value = null
  slideDragOver.value = null
  if (from == null) return
  slideIds.value = moveHomepageItem(slideIds.value, from, to)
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
  <StaffResourceView
    title="Homepage manager"
    subtitle="Configure the header carousel and Our selections while previewing the actual Home"
    :loading="query.isPending"
  >
    <template #actions>
      <Button class="h-11 min-w-45.5 font-bold" type="button" :disabled="saving" @click="saveSelections">
        Save homepage
      </Button>
    </template>

    <div class="grid gap-4 lg:grid-cols-5">
      <div class="space-y-4 rounded-xl border bg-card p-4 lg:col-span-2">
        <section class="rounded-md border bg-soft p-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-lg font-bold">1. Header carousel</h2>
              <p class="mt-1 text-[10px] text-muted-foreground">Drag to reorder · every image requires an internal link</p>
            </div>
            <span class="text-xs text-muted-foreground">{{ orderedSlides.length }} / {{ HOMEPAGE_SLOT_LIMIT }} images</span>
          </div>

          <p v-if="!orderedSlides.length" class="mt-3 rounded-md border border-dashed bg-card px-3 py-4 text-xs text-muted-foreground">
            No header images yet. Add up to {{ HOMEPAGE_SLOT_LIMIT }} slides with an internal path.
          </p>

          <article
            v-for="(slide, index) in orderedSlides"
            :key="staffStr(slide, 'id')"
            class="mt-3 rounded-md border bg-card p-3"
            :class="slideDragOver === index ? 'ring-2 ring-primary' : ''"
            draggable="true"
            @dragstart="onSlideDragStart($event, index)"
            @dragover="onSlideDragOver($event, index)"
            @dragleave="slideDragOver = slideDragOver === index ? null : slideDragOver"
            @drop.prevent="dropSlide(index)"
            @dragend="slideDragFrom = null; slideDragOver = null"
          >
            <div class="flex items-start gap-3">
              <button
                class="mt-3 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
                type="button"
                data-drag-handle
                draggable="true"
                aria-label="Drag to reorder slide"
                @dragstart="onSlideDragStart($event, index)"
              >
                ≡
              </button>
              <div class="size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                <img
                  v-if="staffStr(slide, 'imageUrl', '') !== '—'"
                  :src="staffStr(slide, 'imageUrl')"
                  alt=""
                  class="size-full object-cover"
                  draggable="false"
                />
                <span v-else class="grid size-full place-items-center text-[10px] font-bold text-muted-foreground">IMG</span>
              </div>
              <div class="min-w-0 grow">
                <p class="truncate text-xs font-bold">{{ slideFileName(slide) }}</p>
                <p class="mt-0.5 truncate text-[10px] text-muted-foreground">{{ staffStr(slide, 'href') }}</p>
                <div class="mt-1 flex flex-wrap gap-1">
                  <Button
                    class="h-7 px-2 text-[10px] font-bold"
                    variant="ghost"
                    type="button"
                    :disabled="saving"
                    @click="startEditHref(slide)"
                  >
                    Edit link
                  </Button>
                  <Button
                    class="h-7 px-2 text-[10px] font-bold text-destructive hover:bg-destructive/10 hover:text-destructive"
                    variant="ghost"
                    type="button"
                    :disabled="saving"
                    @click="removeSlide(staffStr(slide, 'id'))"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </div>
            <div v-if="editingSlideId === staffStr(slide, 'id')" class="mt-3 space-y-2">
              <Input v-model="editingHref" class="h-8" placeholder="/catalog?category=audio" />
              <Button class="h-8 px-3 text-xs font-bold" type="button" :disabled="saving" @click="saveHref">
                Save link
              </Button>
            </div>
          </article>

          <p v-if="hrefError" class="mt-2 text-xs text-destructive">{{ hrefError }}</p>

          <form v-if="orderedSlides.length < HOMEPAGE_SLOT_LIMIT && addingSlide" class="mt-3 space-y-3 rounded-md border bg-card p-3" @submit.prevent="addSlide">
            <div>
              <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">INTERNAL LINK</Label>
              <Input v-model="href" class="mt-1 h-9" placeholder="/catalog?category=audio" />
            </div>
            <div>
              <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">IMAGE · JPEG, PNG, WEBP</Label>
              <label
                class="mt-1 flex h-9 cursor-pointer items-center justify-between rounded-md border bg-page px-3 text-xs text-muted-foreground"
              >
                <span class="truncate">{{ file?.name ?? 'Choose image' }}</span>
                <RiImageAddLine class="size-4 shrink-0" />
                <input
                  :key="fileKey"
                  class="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  @change="file = ($event.target as HTMLInputElement).files?.[0] ?? null"
                />
              </label>
            </div>
            <div class="flex gap-2">
              <Button class="h-8 px-3 text-xs font-bold" type="submit" :disabled="saving">+ Add image</Button>
              <Button class="h-8 px-3 text-xs font-bold" variant="ghost" type="button" @click="addingSlide = false">
                Cancel
              </Button>
            </div>
          </form>
          <Button
            v-else-if="orderedSlides.length < HOMEPAGE_SLOT_LIMIT"
            class="mt-3 h-7 px-3 text-xs font-bold"
            variant="outline"
            type="button"
            @click="addingSlide = true"
          >
            <RiAddLine class="size-3.5" />
            Add image
          </Button>
        </section>

        <section class="rounded-md border bg-soft p-4">
          <div class="flex items-start justify-between gap-3">
            <h2 class="text-lg font-bold">2. Our selections</h2>
            <span class="text-xs text-muted-foreground">{{ selectedIds.length }} / {{ HOMEPAGE_SLOT_LIMIT }} products</span>
          </div>

          <p class="mt-3 text-[10px] font-bold tracking-wide text-muted-foreground">DESCRIPTION · MAX {{ SELECTIONS_DESCRIPTION_MAX }} CHARACTERS</p>
          <Input v-model="description" class="mt-2 h-10" :maxlength="SELECTIONS_DESCRIPTION_MAX" />
          <p class="mt-1 text-right text-[9px] text-muted-foreground">{{ description.length }} / {{ SELECTIONS_DESCRIPTION_MAX }}</p>

          <p class="mt-3 text-[10px] font-bold tracking-wide text-muted-foreground">ORDERED PRODUCTS</p>
          <p
            v-for="(productId, index) in selectedIds"
            :key="productId"
            class="mt-2 flex h-11 items-center justify-between rounded-md border px-3 text-xs font-bold"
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
              <span class="truncate">{{ productName(productId) }}</span>
            </span>
            <span class="ml-2 flex shrink-0 items-center gap-2">
              <span v-if="!isProductDisplayable(productId)" class="text-[10px] font-bold">Not displayable</span>
              <Button
                size="sm"
                variant="ghost"
                class="h-7 px-2 text-[10px] font-bold text-destructive hover:bg-destructive/10 hover:text-destructive"
                type="button"
                @click="selectedIds.splice(index, 1)"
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
                      <ComboboxItem v-for="item in pickerOptions" :key="item.value" :value="item">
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
            <Button class="h-9 shrink-0 font-bold" size="sm" type="button" :disabled="!addProduct" @click="addSelection">
              Add
            </Button>
          </div>
        </section>
      </div>

      <section class="min-w-0 rounded-xl border bg-card p-4 lg:col-span-3">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold">Homepage preview</h2>
            <p class="mt-1 text-[10px] text-muted-foreground">
              Same Home as the storefront. Carousel, category, and Add to cart buttons have no effect here.
            </p>
          </div>
          <span class="text-xs text-muted-foreground">Read-only</span>
        </div>

        <div
          ref="previewFrame"
          class="mt-3 w-full min-w-0 max-h-[min(72vh,880px)] overflow-x-hidden overflow-y-auto rounded-md border bg-page"
          inert
        >
          <div
            class="pointer-events-none"
            :style="{ width: `${HOMEPAGE_PREVIEW_DESKTOP_WIDTH}px`, zoom: previewScale }"
          >
            <StorefrontLayout desktop preview>
              <div class="mx-auto max-w-328 px-16 py-6">
                <HomePage :home="previewHome" preview />
              </div>
            </StorefrontLayout>
          </div>
        </div>

        <div class="mt-3 flex justify-end">
          <Button class="h-8 px-4 text-xs font-bold" type="button" :disabled="saving" @click="saveSelections">
            Save homepage
          </Button>
        </div>
      </section>
    </div>
  </StaffResourceView>
</template>
