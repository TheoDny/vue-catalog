<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { getCatalogProducts } from '@/api/storefront'
import { EmptyState, emptyCopy, PageSkeleton } from '@/components/states'
import ProductCard from '@/components/storefront/ProductCard.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import {
  catalogQueryString,
  clearFiltersKeepQ,
  isValidPriceRange,
  parseCatalogQuery,
  withPageReset,
} from '@/lib/catalogQuery'

const route = useRoute()
const router = useRouter()
const priceError = ref<string | null>(null)

const filters = computed(() => parseCatalogQuery(route.query))
const queryString = computed(() => catalogQueryString(filters.value))

const catalogQuery = useQuery({
  queryKey: computed(() => ['catalog', queryString.value]),
  queryFn: () => getCatalogProducts(queryString.value),
})

const brandsOnPage = computed(() => {
  const items = catalogQuery.data.value?.items ?? []
  return [...new Set(items.map((item) => item.brand).filter(Boolean))]
})

function pushFilters(next: ReturnType<typeof parseCatalogQuery>): void {
  if (!isValidPriceRange(next.priceMin, next.priceMax)) {
    priceError.value = 'Maximum price must be greater than or equal to minimum price.'
    return
  }
  priceError.value = null
  void router.push({ path: '/catalog', query: Object.fromEntries(new URLSearchParams(catalogQueryString(next).slice(1))) })
}
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto grid max-w-[1312px] gap-8 px-4 py-8 md:grid-cols-[16rem_1fr] md:px-8">
      <aside class="space-y-4">
        <h2 class="font-semibold">Filters</h2>
        <Button variant="ghost" class="px-0" type="button" @click="pushFilters(clearFiltersKeepQ(filters))">
          Clear all filters
        </Button>
        <div>
          <p class="text-sm font-medium">Availability</p>
          <label class="mt-1 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              :checked="filters.availability === 'IN_STOCK'"
              @change="pushFilters(withPageReset({ ...filters, availability: filters.availability ? undefined : 'IN_STOCK' }))"
            />
            In stock
          </label>
        </div>
        <div>
          <p class="text-sm font-medium">Price</p>
          <div class="mt-1 flex gap-2">
            <Input type="number" placeholder="Min €" :model-value="filters.priceMin" @change="pushFilters(withPageReset({ ...filters, priceMin: Number(($event.target as HTMLInputElement).value) }))" />
            <Input type="number" placeholder="Max €" :model-value="filters.priceMax" @change="pushFilters(withPageReset({ ...filters, priceMax: Number(($event.target as HTMLInputElement).value) }))" />
          </div>
          <p v-if="priceError" class="mt-1 text-sm text-destructive">{{ priceError }}</p>
        </div>
        <div>
          <p class="text-sm font-medium">Brand</p>
          <label v-for="brand in brandsOnPage" :key="brand" class="mt-1 flex items-center gap-2 text-sm">
            <input type="checkbox" :checked="filters.brand?.includes(brand)" disabled />
            {{ brand }}
          </label>
        </div>
      </aside>
      <section>
        <h1 class="text-3xl font-bold">Catalog</h1>
        <p class="mt-1 text-muted-foreground">Search, filter, and sort published products.</p>
        <select
          class="mt-4 rounded-md border px-3 py-2 text-sm"
          :value="filters.sort"
          @change="pushFilters(withPageReset({ ...filters, sort: ($event.target as HTMLSelectElement).value as typeof filters.sort }))"
        >
          <option value="NAME_ASC">Name A-Z</option>
          <option value="NAME_DESC">Name Z-A</option>
          <option value="PRICE_ASC">Price ascending</option>
          <option value="PRICE_DESC">Price descending</option>
        </select>
        <PageSkeleton v-if="catalogQuery.isPending" class="mt-6" />
        <EmptyState
          v-else-if="!catalogQuery.data?.items.length"
          :title="emptyCopy.catalog.title"
          :description="emptyCopy.catalog.description"
        >
          <template #action>
            <Button type="button" @click="pushFilters(clearFiltersKeepQ(filters))">Clear search and filters</Button>
          </template>
        </EmptyState>
        <div v-else class="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
          <ProductCard v-for="product in catalogQuery.data.items" :key="product.id" :product="product" />
        </div>
        <div v-if="catalogQuery.data && catalogQuery.data.pageCount > 1" class="mt-8 flex gap-2">
          <Button
            v-for="page in catalogQuery.data.pageCount"
            :key="page"
            variant="outline"
            size="sm"
            as-child
          >
            <RouterLink :to="{ path: '/catalog', query: { ...route.query, page: String(page) } }">{{ page }}</RouterLink>
          </Button>
        </div>
      </section>
    </main>
  </div>
</template>
