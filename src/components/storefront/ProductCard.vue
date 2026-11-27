<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { ProductSummary } from '@/api/storefront'
import { Button } from '@/components/ui/button'
import { addOneToCart } from '@/composables/useAddToCart'
import { isBuyable, stockMessage } from '@/lib/stockMessage'

const props = defineProps<{ product: ProductSummary }>()
const message = stockMessage(props.product.stockQuantity)
const buyable = isBuyable(props.product.stockQuantity)
</script>

<template>
  <article class="rounded-2xl border bg-card p-3 shadow-sm">
    <RouterLink :to="`/products/${product.id}`">
      <div class="aspect-square overflow-hidden rounded-lg bg-muted">
        <img v-if="product.imageUrl" :src="product.imageUrl" :alt="product.name" class="h-full w-full object-cover" />
      </div>
      <p class="mt-2 text-xs text-muted-foreground">{{ product.brand }}</p>
      <h3 class="font-medium">{{ product.name }}</h3>
    </RouterLink>
    <p class="mt-1 font-semibold">{{ product.priceTtc.toFixed(2) }} €</p>
    <p v-if="message" class="text-sm text-muted-foreground">{{ message }}</p>
    <Button class="mt-3 w-full" :disabled="!buyable" type="button" @click="addOneToCart(product.id)">
      Add to cart
    </Button>
  </article>
</template>
