<script setup lang="ts">
import { deleteCartLine, getCart, patchCartLine, validateGuestCart } from '@/api/cart'
import { accessCopy, AccessState, emptyCopy, EmptyState, PageSkeleton } from '@/components/states'
import QuantityStepper from '@/components/storefront/QuantityStepper.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { canShowCheckoutCta } from '@/lib/cart/cartCheckout'
import { cartGrandTotalTtc, cartLineUnitTtc } from '@/lib/cart/cartMoney'
import { applyValidatedCart, emptyCartResponse, shouldFetchSessionCart } from '@/lib/cart/cartRevalidate'
import { toastAdjustments } from '@/lib/toasts'
import { useCheckoutDraftStore } from '@/stores/checkoutDraft'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { RiCloseLine } from '@remixicon/vue'
import { cn } from 'cn'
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
    const mode = shouldFetchSessionCart(session.isGuest, guestCart.lines.length)
    if (mode === 'empty') return emptyCartResponse()
    if (mode === 'validate') return validateGuestCart(guestCart.lines)
    return getCart()
  },
  enabled: computed(() => session.loaded),
})

const lines = computed(() => cartQuery.data?.lines ?? [])
const available = computed(() => lines.value.filter((line) => line.quantity > 0))
const selectedLines = computed(() => lines.value.filter((line) => selected.value.includes(line.productId) && line.quantity > 0))
const allSelected = computed(() => available.value.length > 0 && available.value.every((line) => selected.value.includes(line.productId)))
const selectAllState = computed(() =>
  allSelected.value ? true : selectedLines.value.length > 0 ? 'indeterminate' : false,
)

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

function toggleAll(checked: boolean | 'indeterminate'): void {
  selected.value = checked === true ? available.value.map((line) => line.productId) : []
}

function toggle(id: string, enabled: boolean, checked: boolean | 'indeterminate'): void {
  if (!enabled) return
  if (checked === true) {
    if (!selected.value.includes(id)) selected.value = [...selected.value, id]
    return
  }
  selected.value = selected.value.filter((item) => item !== id)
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
  <StorefrontLayout>
    <main class="mx-auto max-w-328 px-4 py-8 md:px-16">
      <p class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Cart</p>
      <h1 class="mt-2 text-4xl font-bold">Choose what to buy</h1>
      <p class="mt-2 text-sm text-muted-foreground">Select any combination. Items you leave unchecked stay in your cart.</p>
      <PageSkeleton v-if="cartQuery.isPending" class="mt-6" variant="table" />
      <AccessState v-else-if="cartQuery.isError" class="mt-6" v-bind="accessCopy.loadFailed">
        <template #action>
          <Button type="button" @click="cartQuery.refetch()">Try again</Button>
        </template>
      </AccessState>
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
          <div class="flex h-12 items-center gap-3 rounded-md bg-muted px-5">
            <Checkbox
              id="cart-select-all"
              :model-value="selectAllState"
              @update:model-value="toggleAll"
            />
            <Label for="cart-select-all" class="text-sm font-semibold text-primary">
              Select all available
            </Label>
            <span class="text-[10px] text-muted-foreground">Uncheck to clear selection</span>
            <span class="ml-auto text-sm font-semibold text-primary">
              {{ selectedLines.length }} of {{ lines.length }} selected
            </span>
          </div>
          <Card
            v-for="line in lines"
            :key="line.productId"
            :class="cn(
              line.quantity <= 0 && 'bg-muted',
              isCapped(line.productId) && 'border-gold',
            )"
          >
            <CardContent class="flex flex-col gap-4 py-1 sm:flex-row sm:items-start">
              <Checkbox
                :id="`cart-line-${line.productId}`"
                class="mt-1"
                :model-value="selected.includes(line.productId)"
                :disabled="line.quantity <= 0"
                :aria-label="`Select ${line.name}`"
                @update:model-value="toggle(line.productId, line.quantity > 0, $event)"
              />
              <div class="size-24 shrink-0 overflow-hidden rounded-md bg-muted">
                <img v-if="line.imageUrl" :src="line.imageUrl" alt="" class="size-full object-cover" />
              </div>
              <div class="min-w-0 flex-1">
                <RouterLink :to="`/products/${line.productId}`" class="text-base font-bold">
                  {{ line.name }}
                </RouterLink>
                <p class="mt-1 text-[10px] uppercase text-muted-foreground">{{ line.brand }}</p>
                <p class="mt-1 text-xs text-muted-foreground">
                  Live price · €{{ cartLineUnitTtc(line).toFixed(2) }} each
                </p>
                <Badge v-if="line.quantity <= 0" variant="destructive" class="mt-2">Out of stock</Badge>
                <Badge v-else-if="isCapped(line.productId)" variant="outline" class="mt-2">
                  Quantity changed
                </Badge>
              </div>
              <QuantityStepper
                v-if="line.quantity > 0"
                :model-value="line.quantity"
                :disabled="isCapped(line.productId) && line.quantity === 1"
                @update:model-value="(value) => setQty(line.productId, value)"
              />
              <p v-else class="w-35.5" />
              <Button variant="destructive" type="button" size="icon" @click="remove(line.productId)">
                <RiCloseLine/>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Card class="h-fit">
          <CardHeader>
            <CardTitle class="text-lg font-bold">Order summary</CardTitle>
            <CardDescription>VAT included. Delivery is simulated internally.</CardDescription>
          </CardHeader>
          <CardContent class="flex flex-col gap-3">
            <p class="text-2xl font-bold">
              €{{ cartGrandTotalTtc({ lines: selectedLines }).toFixed(2) }}
              <span class="text-sm font-normal text-muted-foreground">TTC</span>
            </p>
            <Separator />
            <p class="flex justify-between text-sm text-muted-foreground">
              <span>Internal simulated delivery</span>
              <span>€0.00</span>
            </p>
          </CardContent>
          <CardFooter>
            <Button
              v-if="canShowCheckoutCta(selectedLines.length, session.isStaff)"
              class="h-12 w-full font-bold"
              type="button"
              @click="goCheckout"
            >
              Checkout
            </Button>
            <p v-else-if="session.isStaff" class="text-sm text-muted-foreground">
              Staff cannot confirm a shopper PREORDER.
            </p>
          </CardFooter>
        </Card>
      </div>
    </main>
  </StorefrontLayout>
</template>
