<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getProduct } from '@/api/storefront'
import { AccessState, accessCopy, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addOneToCart } from '@/composables/useAddToCart'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { catalogCategoryLocation } from '@/lib/catalogNav'
import { sanitizeDescriptionHtml } from '@/lib/productHtml'
import { isBuyable, stockMessage } from '@/lib/stockMessage'

const route = useRoute()
const productId = computed(() => String(route.params.productId))
const quantity = ref(1)

const productQuery = useQuery({
  queryKey: computed(() => ['product', productId.value]),
  queryFn: () => getProduct(productId.value),
  retry: false,
})

const html = computed(() =>
  productQuery.data.value?.descriptionHtml
    ? sanitizeDescriptionHtml(productQuery.data.value.descriptionHtml)
    : '',
)
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <PageSkeleton v-if="productQuery.isPending" class="mx-auto max-w-[1312px] px-4 py-8 md:px-8" />
    <AccessState v-else-if="productQuery.isError" v-bind="accessCopy.notFound">
      <template #action>
        <Button as-child><RouterLink to="/">Return home</RouterLink></Button>
        <Button variant="outline" as-child><RouterLink to="/catalog">Open catalog</RouterLink></Button>
      </template>
    </AccessState>
    <main v-else-if="productQuery.data" class="mx-auto max-w-[1312px] px-4 py-8 md:px-8">
      <p class="text-sm text-muted-foreground">{{ productQuery.data.brand }}</p>
      <h1 class="text-3xl font-bold">{{ productQuery.data.name }}</h1>
      <p class="mt-2 text-xl font-semibold">{{ productQuery.data.priceTtc.toFixed(2) }} €</p>
      <p v-if="stockMessage(productQuery.data.stockQuantity)" class="mt-2">
        {{ stockMessage(productQuery.data.stockQuantity) }}
      </p>
      <div v-if="html" class="prose mt-6" v-html="html" />
      <div v-if="isBuyable(productQuery.data.stockQuantity)" class="mt-6 flex max-w-xs gap-2">
        <Input v-model.number="quantity" type="number" min="1" />
        <Button type="button" @click="addOneToCart(productQuery.data.id)">Add to cart</Button>
      </div>
      <div class="mt-6 flex gap-2 text-sm">
        <RouterLink
          v-for="cat in productQuery.data.categoryPath ?? []"
          :key="cat.id"
          :to="catalogCategoryLocation(cat.slug)"
        >
          {{ cat.name }}
        </RouterLink>
      </div>
    </main>
  </div>
</template>
