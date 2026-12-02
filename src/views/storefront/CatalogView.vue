<script setup lang="ts">
import { getCatalogProducts, getCategories } from '@/api/storefront'
import { emptyCopy, EmptyState, PageSkeleton } from '@/components/states'
import CatalogFiltersPanel from '@/components/storefront/CatalogFilters.vue'
import ProductCard from '@/components/storefront/ProductCard.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import {
  catalogLocation,
  catalogQueryString,
  clearFiltersKeepQ,
  draftFromFilters,
  isValidPriceRange,
  parseCatalogQuery,
  withPageReset,
  type CatalogFilters,
} from '@/lib/storefront/catalogQuery'
import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { useMediaQuery } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const PAGE_SIZE = 24
const route = useRoute()
const router = useRouter()
const priceError = ref<string | null>(null)
const catalogSearch = ref('')
const isDesktop = useMediaQuery('(min-width: 768px)')

const filters = computed(() => parseCatalogQuery(route.query))
const queryString = computed(() => catalogQueryString(filters.value))
const draft = ref(draftFromFilters(filters.value))

const { data: catalog, isPending, isFetching } = useQuery({
  queryKey: computed(() => ['catalog', queryString.value]),
  queryFn: () => getCatalogProducts(queryString.value),
  placeholderData: keepPreviousData,
})

const { data: categoryTree } = useQuery({
  queryKey: ['categories'],
  queryFn: getCategories,
})

const categoryNodes = computed(() => categoryTree.value?.items ?? [])
const brandsOnPage = computed(() => {
  const items = catalog.value?.items ?? []
  return [...new Set(items.map((item) => item.brand).filter(Boolean))]
})
const showingRange = computed(() => {
  const total = catalog.value?.totalItems ?? 0
  if (!total) return null
  const page = catalog.value?.page ?? 1
  const from = (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, total)
  return { from, to, total, page, pageCount: catalog.value?.pageCount ?? 1 }
})

watch(
  () => filters.value.q,
  (q) => {
    catalogSearch.value = q ?? ''
  },
  { immediate: true },
)

watch(
  () =>
    [
      filters.value.category,
      filters.value.brand,
      filters.value.availability,
      filters.value.priceMin,
      filters.value.priceMax,
    ] as const,
  () => {
    draft.value = draftFromFilters(filters.value)
  },
)

function pushFilters(next: CatalogFilters): void {
  if (!isValidPriceRange(next.priceMin, next.priceMax)) {
    priceError.value = 'Maximum price must be greater than or equal to minimum price.'
    return
  }
  priceError.value = null
  void router.push(catalogLocation(next))
}

function onCatalogSearch(): void {
  pushFilters(withPageReset({ ...filters.value, q: catalogSearch.value.trim() || undefined }))
}

function applyDraft(prices: { priceMin?: number; priceMax?: number }): void {
  pushFilters(
    withPageReset({
      ...filters.value,
      category: draft.value.category,
      brand: draft.value.brand,
      availability: draft.value.availability,
      priceMin: prices.priceMin,
      priceMax: prices.priceMax,
    }),
  )
}

function pageLink(page: number) {
  return catalogLocation({ ...filters.value, page })
}

</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-328 px-4 py-6 lg:px-16">
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 class="text-3xl font-bold">Catalog</h1>
        </div>
        <div class="flex flex-col items-stretch gap-1 md:items-end">
          <div class="flex flex-col gap-3 sm:flex-row">
            <form class="flex-1" @submit.prevent="onCatalogSearch">
              <Input v-model="catalogSearch" class="h-11 min-w-50 rounded-md bg-card" placeholder="Search within catalog" />
            </form>
            <Select
              :model-value="filters.sort ?? 'NAME_ASC'"
              @update:model-value="(value) => pushFilters(withPageReset({ ...filters, sort: String(value) as CatalogFilters['sort'] }))"
            >
              <SelectTrigger class="!h-11 min-w-43 rounded-md bg-card px-4 text-xs font-bold">
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectGroup>
                  <SelectItem value="NAME_ASC">Sort: Name A-Z</SelectItem>
                  <SelectItem value="NAME_DESC">Sort: Name Z-A</SelectItem>
                  <SelectItem value="PRICE_ASC">Sort: Price ascending</SelectItem>
                  <SelectItem value="PRICE_DESC">Sort: Price descending</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div v-if="!isDesktop" class="mt-4">
        <Sheet>
          <SheetTrigger as-child>
            <Button variant="outline" class="w-full">Filters</Button>
          </SheetTrigger>
          <SheetContent side="bottom" class="max-h-[80vh] overflow-y-auto bg-page">
            <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
            <div class="px-4 pb-6">
              <CatalogFiltersPanel
                v-model="draft"
                :nodes="categoryNodes"
                :brands="brandsOnPage"
                :price-error="priceError"
                @apply="applyDraft"
                @clear="pushFilters(clearFiltersKeepQ(filters))"
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div class="mt-4 grid gap-2 xl:gap-6 md:grid-cols-[--spacing(66.5)_1fr]">
        <aside v-if="isDesktop" class="rounded-2xl border bg-card p-4">
          <CatalogFiltersPanel
            v-model="draft"
            :nodes="categoryNodes"
            :brands="brandsOnPage"
            :price-error="priceError"
            @apply="applyDraft"
            @clear="pushFilters(clearFiltersKeepQ(filters))"
          />
        </aside>
        <section>
          <div v-if="!isPending" class="flex flex-wrap items-center gap-3">
            <span class="text-xs text-muted-foreground">{{ catalog?.totalItems ?? 0 }} products</span>
          </div>
          <PageSkeleton v-if="isPending && !catalog" class="mt-4" />
          <EmptyState
            v-else-if="!isFetching && !catalog?.items.length"
            :title="emptyCopy.catalog.title"
            :description="emptyCopy.catalog.description"
          >
            <template #action>
              <Button type="button" @click="pushFilters(clearFiltersKeepQ(filters))">Clear search and filters</Button>
            </template>
          </EmptyState>
          <ScrollArea
            v-else
            class="mt-2 h-[calc(3*15.5rem+2*1rem)] xl:h-[calc(3*15.5rem+2*1.25rem)]"
            type="auto"
          >
            <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6">
              <ProductCard v-for="product in catalog?.items" :key="product.id" :product="product" />
            </div>
          </ScrollArea>
          <div v-if="showingRange && showingRange.pageCount > 1" class="mt-8 flex flex-wrap items-center gap-3">
            <p class="text-xs text-muted-foreground">
              Showing {{ showingRange.from }}–{{ showingRange.to }} of {{ showingRange.total }}
            </p>
            <div class="ml-auto flex flex-wrap gap-2">
              <Button v-if="showingRange.page > 1" variant="outline" size="sm" as-child>
                <RouterLink :to="pageLink(1)">First</RouterLink>
              </Button>
              <Button v-if="showingRange.page > 1" variant="outline" size="sm" as-child>
                <RouterLink :to="pageLink(showingRange.page - 1)">‹</RouterLink>
              </Button>
              <Button
                v-for="page in showingRange.pageCount"
                :key="page"
                :variant="page === showingRange.page ? 'ink' : 'outline'"
                size="sm"
                as-child
              >
                <RouterLink :to="pageLink(page)">{{ page }}</RouterLink>
              </Button>
              <Button v-if="showingRange.page < showingRange.pageCount" variant="outline" size="sm" as-child>
                <RouterLink :to="pageLink(showingRange.page + 1)">Next ›</RouterLink>
              </Button>
              <Button v-if="showingRange.page < showingRange.pageCount" variant="outline" size="sm" as-child>
                <RouterLink :to="pageLink(showingRange.pageCount)">Last</RouterLink>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
