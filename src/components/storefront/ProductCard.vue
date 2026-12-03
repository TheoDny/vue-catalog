<script setup lang="ts">
import { productImageUrl, type ProductSummary } from '@/api/storefront'
import { Button } from '@/components/ui/button'
import { addOneToCart } from '@/composables/useAddToCart'
import { homepagePreviewAllowsAction } from '@/lib/storefront/homepagePreview'
import { isBuyable, stockMessage } from '@/lib/storefront/stockMessage'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps<{ product: ProductSummary; preview?: boolean }>()
const message = computed(() => stockMessage(props.product.stockQuantity))
const buyable = computed(() => isBuyable(props.product.stockQuantity))
const imageUrl = computed(() => productImageUrl(props.product))
const interactive = computed(() => homepagePreviewAllowsAction(Boolean(props.preview)))

function addToCart(): void {
  if (!interactive.value) return
  void addOneToCart(props.product.id)
}
</script>

<template>
  <article class="flex h-62 w-56 xl:w-50 flex-col rounded-2xl border bg-card p-2 xl:p-3 shadow-sm">
    <div class="relative">
      <component
        :is="interactive ? RouterLink : 'div'"
        :to="interactive ? `/products/${product.id}` : undefined"
        class="min-h-0 flex-1"
      >
        <div class="h-28 overflow-hidden rounded-lg bg-muted">
          <img v-if="imageUrl" :src="imageUrl" :alt="product.name" class="h-full w-full object-contain" />
        </div>
        <p class="mt-3 truncate text-xs uppercase tracking-wide text-muted-foreground">{{ product.brand }}</p>
        <h3 class="mt-1 truncate text-base font-bold leading-tight">{{ product.name }}</h3>
      </component>
      <p class="mt-2 text-lg font-bold">
        €{{ product.priceTtc.toFixed(2) }}
        <span class="text-xs font-normal text-muted-foreground">TTC</span>
      </p>
      <p v-if="message" class="text-xs font-bold text-[#a45d12] absolute bottom-0 right-2">{{ message }}</p>
    </div>
    <Button
      class="mt-auto"
      variant="ink"
      size="pill"
      :disabled="!buyable"
      type="button"
      @click="addToCart"
    >
      Add to cart
    </Button>
  </article>
</template>
