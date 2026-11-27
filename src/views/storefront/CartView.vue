<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { deleteCartLine, getCart, validateGuestCart } from '@/api/cart'
import { EmptyState, emptyCopy, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { canShowCheckoutCta } from '@/lib/cartCheckout'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { applyValidatedCart } from '@/lib/cartRevalidate'
import { toastAdjustments } from '@/lib/toasts'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const guestCart = useGuestCartStore()

const cartQuery = useQuery({
  queryKey: computed(() => ['cart-page', session.isGuest]),
  queryFn: async () => {
    if (session.isGuest) {
      return validateGuestCart(guestCart.lines)
    }
    return getCart()
  },
})

watch(
  () => cartQuery.data.value,
  (data) => {
    if (!data) return
    if (data.adjustments?.length) toastAdjustments(data.adjustments)
    if (session.isGuest) {
      guestCart.lines = applyValidatedCart(guestCart.lines, data)
    }
  },
)
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-4xl px-4 py-8">
      <h1 class="text-3xl font-bold">Cart</h1>
      <p class="mt-2 text-muted-foreground">Current prices. Quantities are revalidated when you open this page.</p>
      <PageSkeleton v-if="cartQuery.isPending" class="mt-6" variant="table" />
      <EmptyState
        v-else-if="!(cartQuery.data?.lines.length)"
        :title="emptyCopy.cart.title"
        :description="emptyCopy.cart.description"
      >
        <template #action>
          <Button as-child>
            <RouterLink to="/catalog">Open catalog</RouterLink>
          </Button>
        </template>
      </EmptyState>
      <div v-else class="mt-6 space-y-4" data-testid="cart-lines">
        <article
          v-for="line in cartQuery.data.lines"
          :key="line.productId"
          class="flex items-center justify-between gap-4 rounded-xl border bg-card p-4"
        >
          <div>
            <RouterLink :to="`/products/${line.productId}`" class="font-medium">{{ line.name }}</RouterLink>
            <p class="text-sm text-muted-foreground">{{ line.unitPriceTtc.toFixed(2) }} € · qty {{ line.quantity }}</p>
          </div>
          <p class="font-semibold">{{ line.lineTotalTtc.toFixed(2) }} €</p>
          <Button variant="ghost" size="sm" type="button" @click="deleteCartLine(line.productId)">Remove</Button>
        </article>
        <div class="flex items-center justify-between border-t pt-4">
          <p class="text-lg font-semibold">Total {{ (cartQuery.data.totalTtc ?? cartQuery.data.subtotalTtc ?? 0).toFixed(2) }} €</p>
          <Button v-if="canShowCheckoutCta(cartQuery.data.lines.length, session.isStaff)" as-child>
            <RouterLink to="/checkout">Checkout</RouterLink>
          </Button>
        </div>
      </div>
    </main>
  </div>
</template>
