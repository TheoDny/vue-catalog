<script setup lang="ts">
import { deleteCartLine, getCart, patchCartLine, validateGuestCart } from '@/api/cart'
import { emptyCopy, EmptyState, PageSkeleton } from '@/components/states'
import QuantityStepper from '@/components/storefront/QuantityStepper.vue'
import { Button } from '@/components/ui/button'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { canShowCheckoutCta } from '@/lib/cart/cartCheckout'
import { cartGrandTotalTtc, cartLineUnitTtc } from '@/lib/cart/cartMoney'
import { applyValidatedCart } from '@/lib/cart/cartRevalidate'
import { toastAdjustments } from '@/lib/toasts'
import { useCheckoutDraftStore } from '@/stores/checkoutDraft'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { computed, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const draft = useCheckoutDraftStore()
const router = useRouter()
const selected = ref<string[]>([])

const guestKey = computed(() => guestCart.lines.map((line) => `${line.productId}:${line.quantity}`).join(','))
const cartQuery = useReactiveQuery({
  queryKey: computed(() => ['cart-page', session.isGuest, guestKey.value]),
  queryFn: async () => {
    if (session.isGuest) {
      return validateGuestCart(guestCart.lines)
    }
    return getCart()
  },
})

const lines = computed(() => cartQuery.data?.lines ?? [])
const available = computed(() => lines.value.filter((line) => line.quantity > 0))
const selectedLines = computed(() => lines.value.filter((line) => selected.value.includes(line.productId) && line.quantity > 0))
const allSelected = computed(() => available.value.length > 0 && available.value.every((line) => selected.value.includes(line.productId)))

watch(
  () => cartQuery.data,
  (data) => {
    if (!data) return
    if (data.adjustments?.length) toastAdjustments(data.adjustments)
    if (session.isGuest) {
      guestCart.lines = applyValidatedCart(guestCart.lines, data)
    }
    const ids = data.lines.filter((line) => line.quantity > 0).map((line) => line.productId)
    selected.value = selected.value.filter((id) => ids.includes(id))
    if (!selected.value.length) selected.value = ids
  },
)

function toggleAll(): void {
  selected.value = allSelected.value ? [] : available.value.map((line) => line.productId)
}

function toggle(id: string, enabled: boolean): void {
  if (!enabled) return
  selected.value = selected.value.includes(id) ? selected.value.filter((item) => item !== id) : [...selected.value, id]
}

function isCapped(productId: string): boolean {
  return Boolean(cartQuery.data?.adjustments?.some((item) => item.productId === productId && item.type === 'CAPPED'))
}

async function setQty(productId: string, quantity: number): Promise<void> {
  if (session.isGuest) {
    guestCart.setQuantity(productId, quantity)
    await cartQuery.refetch()
    return
  }
  if (quantity <= 0) {
    await deleteCartLine(productId)
  } else {
    await patchCartLine(productId, quantity)
  }
  await cartQuery.refetch()
}

async function remove(productId: string): Promise<void> {
  if (session.isGuest) {
    guestCart.remove(productId)
    await cartQuery.refetch()
    return
  }
  await deleteCartLine(productId)
  await cartQuery.refetch()
}

function goCheckout(): void {
  draft.setSelection(selected.value)
  void router.push('/checkout')
}
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-328 px-4 py-8 md:px-16">
      <p class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Cart</p>
      <h1 class="mt-2 text-4xl font-bold">Choose what to buy</h1>
      <p class="mt-2 text-sm text-muted-foreground">Select any combination. Items you leave unchecked stay in your cart.</p>
      <PageSkeleton v-if="cartQuery.isPending" class="mt-6" variant="table" />
      <EmptyState
        v-else-if="!lines.length"
        :title="emptyCopy.cart.title"
        :description="emptyCopy.cart.description"
      >
        <template #action>
          <Button as-child>
            <RouterLink to="/catalog">Open catalog</RouterLink>
          </Button>
        </template>
      </EmptyState>
      <div v-else class="mt-5 grid gap-8 lg:grid-cols-[1fr_--spacing(107.5)]">
        <div class="flex flex-col gap-4">
          <div class="flex h-12 items-center rounded-md bg-soft px-5">
            <input :checked="allSelected" type="checkbox" @change="toggleAll" />
            <span class="ml-3 text-sm font-semibold text-primary">Select all available</span>
            <span class="ml-2 text-[10px] text-muted-foreground">Uncheck to clear selection</span>
            <span class="ml-auto text-sm font-semibold text-primary">{{ selectedLines.length }} of {{ lines.length }} selected</span>
          </div>
          <article
            v-for="line in lines"
            :key="line.productId"
            class="flex flex-col gap-4 rounded-xl border px-5 py-5 sm:flex-row sm:items-start"
            :class="line.quantity <= 0 ? 'bg-[#f4f4f4]' : isCapped(line.productId) ? 'border-gold bg-[#fff8ea]' : 'bg-card'"
          >
            <input
              class="mt-1"
              :checked="selected.includes(line.productId)"
              :disabled="line.quantity <= 0"
              type="checkbox"
              @change="toggle(line.productId, line.quantity > 0)"
            />
            <div class="size-24 shrink-0 overflow-hidden rounded-md bg-muted">
              <img v-if="line.imageUrl" :src="line.imageUrl" alt="" class="h-full w-full object-cover" />
            </div>
            <div class="min-w-0 flex-1">
              <RouterLink :to="`/products/${line.productId}`" class="text-base font-bold">{{ line.name }}</RouterLink>
              <p class="mt-1 text-[10px] uppercase text-muted-foreground">{{ line.brand }}</p>
              <p class="mt-1 text-xs text-muted-foreground">Live price · €{{ cartLineUnitTtc(line).toFixed(2) }} each</p>
              <span v-if="line.quantity <= 0" class="mt-2 inline-flex h-6 items-center rounded-full bg-[#fdecec] px-3 text-xs font-bold text-destructive">Out of stock</span>
              <span v-else-if="isCapped(line.productId)" class="mt-2 inline-flex h-6 items-center rounded-full bg-[#fff1d7] px-3 text-xs font-bold text-[#a45d12]">Quantity changed</span>
            </div>
            <QuantityStepper
              v-if="line.quantity > 0"
              :model-value="line.quantity"
              :disabled="isCapped(line.productId) && line.quantity === 1"
              @update:model-value="(value) => setQty(line.productId, value)"
            />
            <p v-else class="w-35.5" />
            <button class="text-sm font-semibold text-destructive" type="button" @click="remove(line.productId)">Remove</button>
          </article>
        </div>
        <aside class="h-fit rounded-2xl border bg-card p-8">
          <h2 class="text-lg font-bold">Order summary</h2>
          <p class="mt-4 text-2xl font-bold">
            €{{ cartGrandTotalTtc({ lines: selectedLines }).toFixed(2) }}
            <span class="text-sm font-normal text-muted-foreground">TTC</span>
          </p>
          <p class="mt-2 flex justify-between text-sm text-muted-foreground">
            <span>Internal simulated delivery</span><span>€0.00</span>
          </p>
          <Button
            v-if="canShowCheckoutCta(selectedLines.length, session.isStaff)"
            class="mt-6 h-12 w-full font-bold"
            type="button"
            @click="goCheckout"
          >
            Checkout
          </Button>
          <p v-else-if="session.isStaff" class="mt-4 text-sm text-muted-foreground">Staff cannot confirm a shopper PREORDER.</p>
        </aside>
      </div>
    </main>
  </div>
</template>
