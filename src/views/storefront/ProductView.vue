<script setup lang="ts">
import { getProduct, productImageUrl } from '@/api/storefront'
import { accessCopy, AccessState, PageSkeleton } from '@/components/states'
import QuantityStepper from '@/components/storefront/QuantityStepper.vue'
import { Button } from '@/components/ui/button'
import { addOneToCart } from '@/composables/useAddToCart'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { catalogCategoryLocation } from '@/lib/storefront/catalogNav'
import { sanitizeDescriptionHtml } from '@/lib/storefront/productHtml'
import { isBuyable, stockMessage } from '@/lib/storefront/stockMessage'
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
const productId = computed(() => String(route.params.productId))
const quantity = ref(1)

const { data: product, isPending, isError } = useQuery({
  queryKey: computed(() => ['product', productId.value]),
  queryFn: () => getProduct(productId.value),
  retry: false,
})

const html = computed(() =>
  product.value?.descriptionHtml ? sanitizeDescriptionHtml(product.value.descriptionHtml) : '',
)
const gallery = computed(() => {
  const images = product.value?.images?.map((item) => item.url).filter(Boolean) ?? []
  const fallback = product.value ? productImageUrl(product.value) : undefined
  return images.length ? images : fallback ? [fallback] : []
})
const selectedImage = ref(0)
const stock = computed(() => (product.value ? stockMessage(product.value.stockQuantity) : null))
const lastCategory = computed(() => product.value?.categoryPath?.at(-1))
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <PageSkeleton v-if="isPending" class="mx-auto max-w-328 px-4 py-8 md:px-16" />
    <AccessState v-else-if="isError" v-bind="accessCopy.notFound">
      <template #action>
        <Button as-child><RouterLink to="/">Return home</RouterLink></Button>
        <Button variant="outline" as-child><RouterLink to="/catalog">Open catalog</RouterLink></Button>
      </template>
    </AccessState>
    <main v-else-if="product" class="mx-auto max-w-328 px-4 py-6 md:px-16">
      <p class="text-xs text-muted-foreground">
        <RouterLink to="/">Home</RouterLink>
        <template v-for="cat in product.categoryPath ?? []" :key="cat.id">
          /
          <RouterLink :to="catalogCategoryLocation(cat.slug)">{{ cat.name }}</RouterLink>
        </template>
      </p>
      <div class="mt-4 grid gap-8 lg:grid-cols-[minmax(0,--spacing(171))_1fr]">
        <div class="flex gap-5 rounded-2xl border bg-card p-5 shadow-sm">
          <div class="h-70 flex-1 overflow-hidden rounded-xl bg-muted md:h-135">
            <img v-if="gallery[selectedImage]" :src="gallery[selectedImage]" :alt="product.name" class="h-full w-full object-cover" />
          </div>
          <div class="hidden w-18.5 flex-col gap-3 md:flex">
            <button
              v-for="(url, index) in gallery"
              :key="url"
              class="size-18.5 overflow-hidden rounded-md border"
              :class="selectedImage === index ? 'border-primary' : 'border-border'"
              type="button"
              @click="selectedImage = index"
            >
              <img :src="url" alt="" class="h-full w-full object-cover" />
            </button>
          </div>
        </div>
        <div class="flex lg:flex-col flex-row justify-between">
          <div>
            <p class="text-xs font-bold uppercase tracking-wide text-muted-foreground">{{ product.brand }}</p>
            <h1 class="mt-2 text-[34px] font-bold leading-tight">{{ product.name }}</h1>
            <hr class="mt-4 border-border">
            <p class="mt-4 text-3xl font-bold">
              €{{ product.priceTtc.toFixed(2) }}
              <span class="text-sm font-normal text-muted-foreground">TTC</span>
            </p>
            <p class="mt-1 text-xs text-muted-foreground">VAT included in the displayed price.</p>
            <span
              v-if="stock"
              class="mt-3 inline-flex h-7 items-center rounded-full bg-[#fff1d7] px-3 text-xs font-bold text-[#a45d12]"
            >
              {{ stock }}
            </span>
          </div>
          <div>
            <p class="mt-3 text-sm font-bold">Quantity</p>
            <div v-if="isBuyable(product.stockQuantity)" class="mt-2 flex flex-wrap items-center gap-4">
              <QuantityStepper v-model="quantity" size="product" :min="1" :max="product.stockQuantity || undefined" />
              <Button variant="ink" class="h-12 max-w-64 w-full rounded-3xl text-sm font-bold" type="button" @click="addOneToCart(product.id, quantity)">
                Add to cart
              </Button>
            </div>
            <p class="mt-3 text-xs text-muted-foreground">Quantity is limited to current availability.</p>
            <div class="mt-4 grid grid-cols-2 gap-4 rounded-xl bg-soft p-4">
              <div>
                <p class="text-xs font-bold">Clear availability</p>
                <p class="text-xs text-muted-foreground">Your cart can never exceed available stock.</p>
              </div>
              <div>
                <p class="text-xs font-bold">Quantity selector</p>
                <p class="text-xs text-muted-foreground">Quantity is chosen only on this product page.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-6 flex flex-col gap-6 rounded-2xl border bg-card px-6 py-5 md:flex-row">
        <div class="flex-1">
          <h2 class="text-xl font-bold">Product details</h2>
          <div v-if="html" class="description-html mt-3 text-sm text-muted-foreground" v-html="html" />
        </div>
        <div class="hidden w-px bg-border md:block" />
        <div class="flex-1">
          <h2 class="text-xl font-bold">Category</h2>
          <p class="mt-3 text-sm text-muted-foreground">{{ (product.categoryPath ?? []).map((c) => c.name).join(' / ') }}</p>
          <RouterLink v-if="lastCategory" class="mt-2 block text-xs font-bold" :to="catalogCategoryLocation(lastCategory.slug)">
            Explore more {{ lastCategory.name }} →
          </RouterLink>
        </div>
      </div>
    </main>
  </div>
</template>
