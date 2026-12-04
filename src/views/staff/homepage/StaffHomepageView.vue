<script setup lang="ts">
import { getStaffHomepage, getStaffProducts, patchHomepageCarousel, reorderHomepageCarousel, staffMutate } from '@/api/staff'
import { getHome } from '@/api/storefront'
import StaffHomepageCarouselSection from '@/components/staff/homepage/StaffHomepageCarouselSection.vue'
import StaffHomepageHeroSection from '@/components/staff/homepage/StaffHomepageHeroSection.vue'
import StaffHomepagePreview from '@/components/staff/homepage/StaffHomepagePreview.vue'
import StaffHomepageSelectionsSection from '@/components/staff/homepage/StaffHomepageSelectionsSection.vue'
import { Button } from '@/components/ui/button'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { isValidHomepageHref } from '@/lib/storefront/homepageHref'
import { homepagePreviewHome, homepagePreviewImageUrl } from '@/lib/storefront/homepagePreview'
import { staffNum, staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductPickerOption } from '@/lib/staff/product/staffProductIdentity'
import {
  HOMEPAGE_CTA_MAX,
  HOMEPAGE_KICKER_MAX,
  HOMEPAGE_SLOT_LIMIT,
  HOMEPAGE_TITLE_MAX,
  homepageCarouselItems,
  homepageHeroFromRow,
  homepageSelectionItems,
  homepageSelectionsDescription,
  homepageSlideCopy,
  homepageWarnings,
  isSelectionDisplayable,
  mergeHomepageOrder,
  selectionProductId,
  SELECTIONS_DESCRIPTION_MAX,
  type HomepageSlideCopy,
} from '@/lib/staff/homepage/staffHomepage'
import { toastSuccess } from '@/lib/toasts'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { computed, ref, watch } from 'vue'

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
const selectedIds = ref<string[]>([])
const slideIds = ref<string[]>([])
const slideCopy = ref<Record<string, HomepageSlideCopy>>({})
const hrefError = ref<string | null>(null)
const saving = ref(false)

const pickerOptions = computed(() =>
  staffRows(products.data?.items)
    .filter((item) => !selectedIds.value.includes(staffStr(item, 'id')))
    .map(staffProductPickerOption),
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

function productBrand(productId: string): string {
  const fromPicker = products.data?.items.find((row) => String(row.id) === productId)
  if (fromPicker?.brand) return String(fromPicker.brand)
  const published = publicHome.data?.selections.products.find((product) => product.id === productId)
  return published?.brand ?? ''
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
    const hrefInvalid = orderedSlides.value.some((slide) => !isValidHomepageHref(copyFor(staffStr(slide, 'id', '')).href))
    if (hrefInvalid || !isValidHomepageHref(heroCtaHref.value)) {
      hrefError.value = 'Use an internal path such as /catalog?category=audio.'
      return
    }
    if (slideIds.value.length) {
      await reorderHomepageCarousel(slideIds.value)
    }
    for (const slide of orderedSlides.value) {
      const id = staffStr(slide, 'id', '')
      const copy = copyFor(id)
      await patchHomepageCarousel(id, {
        href: copy.href.trim(),
        kicker: copy.kicker.trim(),
        title: copy.title.trim(),
        ctaLabel: copy.ctaLabel.trim(),
      })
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
        <StaffHomepageCarouselSection
          v-model:slide-ids="slideIds"
          v-model:slide-copy="slideCopy"
          v-model:href-error="hrefError"
          v-model:saving="saving"
          :slides="orderedSlides"
          @remove="removeSlide"
          @added="query.refetch()"
        />
        <StaffHomepageHeroSection
          v-model:kicker="heroKicker"
          v-model:title="heroTitle"
          v-model:cta-label="heroCtaLabel"
          v-model:cta-href="heroCtaHref"
        />
        <StaffHomepageSelectionsSection
          v-model:description="description"
          v-model:selected-ids="selectedIds"
          :picker-options="pickerOptions"
          :warnings="warnings"
          :product-name="productName"
          :product-brand="productBrand"
          :product-thumb="productThumb"
          :is-product-displayable="isProductDisplayable"
        />
      </div>

      <StaffHomepagePreview :home="previewHome" :saving="saving" @save="saveSelections" />
    </div>
  </StaffResourceView>
</template>
