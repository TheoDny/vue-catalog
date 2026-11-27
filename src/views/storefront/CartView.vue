<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { getCart, validateGuestCart } from '@/api/cart'
import { EmptyState, emptyCopy, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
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
      <div v-else class="mt-6" data-testid="cart-lines">
        <slot />
      </div>
    </main>
  </div>
</template>
