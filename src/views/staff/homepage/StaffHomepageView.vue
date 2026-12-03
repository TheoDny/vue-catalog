<script setup lang="ts">
import {
  getStaffHomepage,
  getStaffProducts,
  patchHomepageCarousel,
  reorderHomepageCarousel,
  staffMutate,
  uploadHomepageSlide,
} from '@/api/staff'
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
import {
  homepagePreviewFrameWidth,
  homepagePreviewHome,
  homepagePreviewImageUrl,
  homepagePreviewScale,
  type HomepagePreviewViewport,
} from '@/lib/storefront/homepagePreview'
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
  HOMEPAGE_CTA_MAX,
  HOMEPAGE_KICKER_MAX,
  HOMEPAGE_SLOT_LIMIT,
  HOMEPAGE_TITLE_MAX,
  homepageCarouselItems,
  homepageDragShouldStart,
  homepageHeroFromRow,
  homepageSelectionItems,
  homepageSelectionsDescription,
  homepageSlideCopy,
  homepageWarnings,
  isSelectionDisplayable,
  mergeHomepageOrder,
  moveHomepageItem,
  selectionProductId,
  SELECTIONS_DESCRIPTION_MAX,
  slideFileName,
  type HomepageSlideCopy,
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
const heroKicker = ref('')
const heroTitle = ref('')
const heroCtaLabel = ref('')
const heroCtaHref = ref('/catalog')
const href = ref('/catalog')
const addKicker = ref('')
const addTitle = ref('')
const addCtaLabel = ref('')
const file = ref<File | null>(null)
const fileKey = ref(0)
const addProduct = ref<{ value: string; label: string } | undefined>(undefined)
const selectedIds = ref<string[]>([])
const slideIds = ref<string[]>([])
const slideCopy = ref<Record<string, HomepageSlideCopy>>({})
const hrefError = ref<string | null>(null)
const addingSlide = ref(false)
const previewViewport = ref<HomepagePreviewViewport>('desktop')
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
    const hero = homepageHeroFromRow(next)
    heroKicker.value = hero.kicker
    heroTitle.value = hero.title
    heroCtaLabel.value = hero.ctaLabel
    heroCtaHref.value = hero.ctaHref
    selectedIds.value = homepageSelectionItems(next)
      .map(selectionProductId)
      .filter((id) => id !== '—')
    const incomingSlides = homepageCarouselItems(next)
    slideIds.value = mergeHomepageOrder(
      slideIds.value,
      incomingSlides.map((slide) => staffStr(slide, 'id', '')).filter((id) => id && id !== '—'),
    )
    const copies: Record<string, HomepageSlideCopy> = {}
    for (const slide of incomingSlides) {
      const id = staffStr(slide, 'id', '')
      if (id && id !== '—') copies[id] = homepageSlideCopy(slide)
    }
    slideCopy.value = copies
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

function productThumb(productId: string): string | undefined {
  const fromPicker = products.data?.items.find((row) => String(row.id) === productId)
  const fromPickerUrl = homepagePreviewImageUrl(fromPicker)
  if (fromPickerUrl) return fromPickerUrl
  const published = publicHome.data?.selections.products.find((product) => product.id === productId)
  return published?.primaryImageUrl ?? published?.imageUrl ?? undefined
}

function copyFor(slideId: string): HomepageSlideCopy {
  return slideCopy.value[slideId] ?? { href: '/', kicker: '', title: '', ctaLabel: '' }
}

function setSlideCopy(slideId: string, field: keyof HomepageSlideCopy, value: string | number): void {
  slideCopy.value = { ...slideCopy.value, [slideId]: { ...copyFor(slideId), [field]: String(value) } }
}

const previewFrame = ref<HTMLElement | null>(null)
const previewScale = ref(1)

function updatePreviewScale(): void {
  previewScale.value = homepagePreviewScale(
    previewFrame.value?.clientWidth ?? 0,
    homepagePreviewFrameWidth(previewViewport.value),
  )
}

onMounted(updatePreviewScale)
useResizeObserver(previewFrame, updatePreviewScale)
watch(previewViewport, updatePreviewScale)

const previewLayoutWidth = computed(() => homepagePreviewFrameWidth(previewViewport.value))

const previewHome = computed(() =>
  homepagePreviewHome({
    categories: publicHome.data?.topLevelCategories ?? [],
    slides: orderedSlides.value.map((slide) => {
      const id = staffStr(slide, 'id', '')
      return { ...slide, ...copyFor(id) }
    }),
    description: description.value,
    hero: {
      kicker: heroKicker.value,
      title: heroTitle.value,
      ctaLabel: heroCtaLabel.value,
      ctaHref: heroCtaHref.value,
    },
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
    await uploadHomepageSlide(file.value, href.value.trim(), {
      kicker: addKicker.value.trim(),
      title: addTitle.value.trim(),
      ctaLabel: addCtaLabel.value.trim(),
    })
    toastSuccess('saved')
    file.value = null
    fileKey.value += 1
    href.value = '/catalog'
    addKicker.value = ''
    addTitle.value = ''
    addCtaLabel.value = ''
    addingSlide.value = false
    await query.refetch()
  } finally {
    saving.value = false
  }
}

async function removeSlide(itemId: string): Promise<void> {
  saving.value = true
  try {
    await staffMutate(`/staff/homepage/carousel/${itemId}`, 'DELETE')
    await query.refetch()
  } finally {
    saving.value = false
  }
}

async function saveSelections(): Promise<void> {
  saving.value = true
  hrefError.value = null
  try {
    if (slideIds.value.length) {
      await reorderHomepageCarousel(slideIds.value)
    }
    for (const slide of orderedSlides.value) {
      const id = staffStr(slide, 'id', '')
      const copy = copyFor(id)
      if (!isValidHomepageHref(copy.href)) {
        hrefError.value = 'Use an internal path such as /catalog?category=audio.'
        return
      }
      await patchHomepageCarousel(id, {
        href: copy.href.trim(),
        kicker: copy.kicker.trim(),
        title: copy.title.trim(),
        ctaLabel: copy.ctaLabel.trim(),
      })
    }
    if (!isValidHomepageHref(heroCtaHref.value)) {
      hrefError.value = 'Use an internal path such as /catalog?category=audio.'
      return
    }
    const patched = await staffMutate<StaffRow>('/staff/homepage', 'PATCH', {
      version: version.value,
      selectionsDescription: description.value.slice(0, SELECTIONS_DESCRIPTION_MAX),
      hero: {
        kicker: heroKicker.value.slice(0, HOMEPAGE_KICKER_MAX),
        title: heroTitle.value.slice(0, HOMEPAGE_TITLE_MAX),
        ctaLabel: heroCtaLabel.value.slice(0, HOMEPAGE_CTA_MAX),
        ctaHref: heroCtaHref.value.trim() || '/catalog',
      },
    })
    await staffMutate('/staff/homepage/selections', 'PUT', {
      version: staffNum(patched, 'version') || version.value,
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
    subtitle="Configure carousel copy, the empty-hero fallback, and Our selections while previewing Home"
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
                class="mt-8 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
                type="button"
                data-drag-handle
                draggable="true"
                aria-label="Drag to reorder slide"
                @dragstart="onSlideDragStart($event, index)"
              >
                ≡
              </button>
              <div class="h-20 w-32 shrink-0 overflow-hidden rounded-md bg-muted">
                <img
                  v-if="staffStr(slide, 'imageUrl', '') !== '—'"
                  :src="staffStr(slide, 'imageUrl')"
                  alt=""
                  class="size-full object-cover"
                  draggable="false"
                />
                <span v-else class="grid size-full place-items-center text-[10px] font-bold text-muted-foreground">IMG</span>
              </div>
              <div class="min-w-0 grow space-y-2">
                <p class="truncate text-xs font-bold">{{ slideFileName(slide) }}</p>
                <Input
                  class="h-8 text-xs"
                  placeholder="/catalog?category=audio"
                  :model-value="copyFor(staffStr(slide, 'id')).href"
                  @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'href', $event)"
                />
                <Input
                  class="h-8 text-xs"
                  placeholder="Kicker"
                  :maxlength="HOMEPAGE_KICKER_MAX"
                  :model-value="copyFor(staffStr(slide, 'id')).kicker"
                  @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'kicker', $event)"
                />
                <Input
                  class="h-8 text-xs"
                  placeholder="Headline"
                  :maxlength="HOMEPAGE_TITLE_MAX"
                  :model-value="copyFor(staffStr(slide, 'id')).title"
                  @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'title', $event)"
                />
                <Input
                  class="h-8 text-xs"
                  placeholder="Button label"
                  :maxlength="HOMEPAGE_CTA_MAX"
                  :model-value="copyFor(staffStr(slide, 'id')).ctaLabel"
                  @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'ctaLabel', $event)"
                />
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
          </article>

          <p v-if="hrefError" class="mt-2 text-xs text-destructive">{{ hrefError }}</p>

          <form v-if="orderedSlides.length < HOMEPAGE_SLOT_LIMIT && addingSlide" class="mt-3 space-y-3 rounded-md border bg-card p-3" @submit.prevent="addSlide">
            <div>
              <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">INTERNAL LINK</Label>
              <Input v-model="href" class="mt-1 h-9" placeholder="/catalog?category=audio" />
            </div>
            <div>
              <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">KICKER · HEADLINE · BUTTON</Label>
              <Input v-model="addKicker" class="mt-1 h-8 text-xs" placeholder="Kicker" :maxlength="HOMEPAGE_KICKER_MAX" />
              <Input v-model="addTitle" class="mt-1 h-8 text-xs" placeholder="Headline" :maxlength="HOMEPAGE_TITLE_MAX" />
              <Input v-model="addCtaLabel" class="mt-1 h-8 text-xs" placeholder="Button label" :maxlength="HOMEPAGE_CTA_MAX" />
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
          <h2 class="text-lg font-bold">2. Empty-carousel hero</h2>
          <p class="mt-1 text-[10px] text-muted-foreground">Shown on Home only when there are no slides. Blank fields use storefront fallbacks.</p>
          <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">KICKER</Label>
          <Input v-model="heroKicker" class="mt-1 h-9" :maxlength="HOMEPAGE_KICKER_MAX" />
          <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">TITLE</Label>
          <Input v-model="heroTitle" class="mt-1 h-9" :maxlength="HOMEPAGE_TITLE_MAX" />
          <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">BUTTON LABEL</Label>
          <Input v-model="heroCtaLabel" class="mt-1 h-9" :maxlength="HOMEPAGE_CTA_MAX" />
          <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">BUTTON LINK</Label>
          <Input v-model="heroCtaHref" class="mt-1 h-9" placeholder="/catalog" />
        </section>

        <section class="rounded-md border bg-soft p-4">
          <div class="flex items-start justify-between gap-3">
            <h2 class="text-lg font-bold">3. Our selections</h2>
            <span class="text-xs text-muted-foreground">{{ selectedIds.length }} / {{ HOMEPAGE_SLOT_LIMIT }} products</span>
          </div>

          <p class="mt-3 text-[10px] font-bold tracking-wide text-muted-foreground">DESCRIPTION · MAX {{ SELECTIONS_DESCRIPTION_MAX }} CHARACTERS</p>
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
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold">Homepage preview</h2>
            <p class="mt-1 text-[10px] text-muted-foreground">
              Same Home as the storefront. Carousel, category, and Add to cart buttons have no effect here.
            </p>
          </div>
          <div class="flex items-center gap-1 rounded-full border bg-soft p-1">
            <Button
              class="h-7 rounded-full px-3 text-[10px] font-bold"
              :variant="previewViewport === 'desktop' ? 'default' : 'ghost'"
              type="button"
              @click="previewViewport = 'desktop'"
            >
              Desktop
            </Button>
            <Button
              class="h-7 rounded-full px-3 text-[10px] font-bold"
              :variant="previewViewport === 'mobile' ? 'default' : 'ghost'"
              type="button"
              @click="previewViewport = 'mobile'"
            >
              Mobile
            </Button>
          </div>
        </div>

        <div
          ref="previewFrame"
          class="mt-3 w-full min-w-0 max-h-[min(72vh,880px)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-md border bg-page"
          tabindex="0"
          aria-label="Homepage preview"
        >
          <div
            class="pointer-events-none"
            inert
            :style="{ width: `${previewLayoutWidth}px`, zoom: previewScale }"
          >
            <StorefrontLayout :desktop="previewViewport === 'desktop'" preview>
              <div
                class="mx-auto max-w-328 py-6"
                :class="previewViewport === 'desktop' ? 'px-16' : 'px-4'"
              >
                <HomePage :home="previewHome" preview :preview-viewport="previewViewport" />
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
