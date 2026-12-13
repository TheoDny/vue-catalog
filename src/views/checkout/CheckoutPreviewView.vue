<script setup lang="ts">
import { getAddresses, type Address } from '@/api/account'
import { getCart, validateGuestCart } from '@/api/cart'
import { createPreorder, previewCheckout } from '@/api/checkout'
import { ApiError } from '@/api/errors'
import AddressFormFields from '@/components/account/AddressFormFields.vue'
import CheckoutAddAddressDialog from '@/components/checkout/CheckoutAddAddressDialog.vue'
import ItemsAndTotals from '@/components/checkout/ItemsAndTotals.vue'
import { emptyCopy, EmptyState } from '@/components/states'
import { Button, LoadingButton } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { isDefaultAddress } from '@/lib/account/address/addressDefault'
import { SIMULATED_DELIVERY_FEE } from '@/lib/cart/cartMoney'
import { applyValidatedCart, emptyCartResponse, shouldFetchSessionCart } from '@/lib/cart/cartRevalidate'
import {
  checkoutRequest,
  checkoutReviewLines,
  customerCheckoutReady,
  guestCheckoutReady,
  selectedCheckoutLines,
} from '@/lib/checkout/checkoutRequest'
import { confirmBlockedCopy, confirmLineIssues } from '@/lib/checkout/confirmRevalidate'
import { toastAdjustments } from '@/lib/toasts'
import { useCheckoutDraftStore } from '@/stores/checkoutDraft'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { useQueryClient } from '@tanstack/vue-query'
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const draft = useCheckoutDraftStore()
const router = useRouter()
const queryClient = useQueryClient()
const email = ref(session.me?.email ?? '')
watch(
  () => session.me?.email,
  (value) => {
    if (value) email.value = value
  },
)
const addressId = ref<string | undefined>()
const guestAddress = reactive({
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  postalCode: '',
  country: 'FR',
})
const error = ref<string | null>(null)
const existingOrderId = ref<string | null>(null)
const submitting = ref(false)
const addressOpen = ref(false)

function openNewAddress(): void {
  addressOpen.value = true
}

async function onAddressSaved(created: Address): Promise<void> {
  await addresses.refetch()
  addressId.value = created.id
}

const guestKey = computed(() => guestCart.lines.map((line) => `${line.productId}:${line.quantity}`).join(','))
const cartQuery = useReactiveQuery({
  queryKey: computed(() => ['checkout-cart', 'vat', session.isGuest, guestKey.value]),
  queryFn: async () => {
    const mode = shouldFetchSessionCart(session.isGuest, guestCart.lines.length)
    if (mode === 'empty') return emptyCartResponse()
    if (mode === 'validate') return validateGuestCart(guestCart.lines)
    return getCart()
  },
  enabled: computed(() => session.loaded),
})
const addresses = useReactiveQuery({
  queryKey: ['addresses'],
  queryFn: getAddresses,
  enabled: computed(() => session.isCustomer),
})

const lines = computed(() => {
  const source = cartQuery.data?.lines?.length ? cartQuery.data.lines : guestCart.lines
  return selectedCheckoutLines(source, draft.selectedProductIds).map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
  }))
})

watch(
  () => addresses.data?.items,
  (items) => {
    if (!items?.length || addressId.value) return
    addressId.value = items.find((item) => isDefaultAddress(item))?.id ?? items[0]?.id
  },
  { immediate: true },
)

const requestBody = computed(() =>
  checkoutRequest({
    lines: lines.value,
    addressId: session.isCustomer ? addressId.value : undefined,
    address: session.isGuest ? { ...guestAddress, country: 'FR' } : undefined,
    email: session.isGuest ? email.value : undefined,
  }),
)

const ready = computed(() => {
  if (!lines.value.length || session.isStaff) return false
  if (session.isGuest) return guestCheckoutReady(email.value, guestAddress)
  return customerCheckoutReady(addressId.value, lines.value.length)
})

const preview = useReactiveQuery({
  queryKey: computed(() => ['checkout-preview', JSON.stringify(requestBody.value)]),
  queryFn: () => previewCheckout(requestBody.value),
  enabled: computed(() => ready.value),
})

const reviewLines = computed(() =>
  checkoutReviewLines(
    preview.data?.lines,
    cartQuery.data?.lines ?? [],
    guestCart.lines,
    draft.selectedProductIds,
  ),
)

watch(
  () => preview.isError,
  (failed) => {
    if (!failed) return
    error.value = 'This cart cannot be confirmed yet. Return to the cart if stock changed.'
  },
)

async function confirmPreorder(): Promise<void> {
  error.value = null
  existingOrderId.value = null
  if (!preview.data?.canConfirm) {
    error.value = session.isStaff
      ? 'A staff account cannot create a Customer order.'
      : 'This preview cannot be confirmed.'
    return
  }
  submitting.value = true
  try {
    const body = requestBody.value
    const requested = body.lines
    const validated = session.isGuest ? await validateGuestCart(guestCart.lines) : await getCart()
    if (validated.adjustments?.length) toastAdjustments(validated.adjustments)
    if (session.isGuest) guestCart.lines = applyValidatedCart(guestCart.lines, validated)
    const issues = confirmLineIssues(requested, validated)
    if (issues.length) {
      error.value = `${confirmBlockedCopy(issues)} Nothing was sent. Return to the cart to review the selected lines.`
      return
    }
    const result = await createPreorder(body)
    guestCart.removeMany(requested.map((line) => line.productId))
    draft.clear()
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['cart'] }),
      queryClient.invalidateQueries({ queryKey: ['checkout-cart'] }),
      queryClient.invalidateQueries({ queryKey: ['cart-page'] }),
    ])
    const unpaid = typeof result.unpaidToken === 'string' ? result.unpaidToken : null
    const id = typeof result.id === 'string' ? result.id : null
    if (unpaid) {
      await router.push(`/preorders/${unpaid}`)
      return
    }
    if (id) {
      await router.push(`/account/orders/${id}`)
    }
  } catch (caught) {
    if (caught instanceof ApiError) {
      if (caught.code === 'EMAIL_IS_CUSTOMER') {
        error.value = 'This email already has a Customer account. Log in to continue.'
        return
      }
      if (caught.code === 'EMAIL_IS_STAFF') {
        error.value = 'Staff cannot create a shopper order.'
        return
      }
      if (caught.code === 'PREORDER_EXISTS') {
        existingOrderId.value = String(caught.details.orderId ?? '')
        error.value = 'You already have a pending PREORDER.'
        return
      }
      error.value = caught.message
      return
    }
    error.value = 'Unable to confirm this PREORDER.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <StorefrontLayout>
    <main class="mx-auto max-w-328 px-4 py-8 md:px-16">
      <p class="text-[10px] text-muted-foreground">Home / Cart / Review</p>
      <RouterLink class="mt-2 block text-xs font-bold text-primary" to="/cart">← Back to cart</RouterLink>
      <h1 class="mt-3 text-3xl font-extrabold">Review before you confirm</h1>
      <p class="mt-2 text-xs text-muted-foreground">Nothing is created or reserved until you confirm. Live values freeze on Confirm.</p>
      <p v-if="error" class="mt-4 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">
        {{ error }}
        <RouterLink v-if="existingOrderId" class="mt-2 block font-bold text-primary" :to="`/account/orders/${existingOrderId}`">
          Open pending order
        </RouterLink>
      </p>
      <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_--spacing(108.5)]">
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <EmptyState
            v-if="!reviewLines.length"
            :title="emptyCopy.checkoutSelection.title"
            :description="emptyCopy.checkoutSelection.description"
          >
            <template #action>
              <Button as-child>
                <RouterLink to="/cart">Back to cart</RouterLink>
              </Button>
            </template>
          </EmptyState>
          <ItemsAndTotals
            v-else
            :lines="reviewLines"
            :total-ttc="ready ? preview.data?.totalTtc : undefined"
            :total-ht="ready ? preview.data?.totalHt : undefined"
            :total-vat="ready ? preview.data?.totalVat : undefined"
            :delivery-fee="SIMULATED_DELIVERY_FEE"
            delivery-service-label="Delivery"
          />
        </section>
        <div class="flex flex-col gap-5">
          <section class="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 class="text-lg font-bold">Deliver to</h2>
            <template v-if="session.isCustomer">
              <p v-if="addresses.data?.items.find((item) => item.id === addressId)" class="mt-4 text-xs font-bold">
                {{ addresses.data.items.find((item) => item.id === addressId)?.fullName }}
              </p>
              <p class="text-xs text-muted-foreground">
                {{ addresses.data?.items.find((item) => item.id === addressId)?.line1 }}
              </p>
              <label v-for="item in addresses.data?.items ?? []" :key="item.id" class="mt-3 flex items-start gap-2 text-sm">
                <input v-model="addressId" type="radio" :value="item.id" />
                <span>{{ item.city }} {{ item.postalCode }}</span>
              </label>
              <button class="mt-3 block text-[10px] font-bold text-primary" type="button" @click="openNewAddress">
                + Add a new address
              </button>
            </template>
            <form v-else-if="session.isGuest" class="mt-4 space-y-3" @submit.prevent>
              <Label>Email</Label>
              <Input v-model="email" type="email" class="h-11" required />
              <AddressFormFields v-model="guestAddress" />
            </form>
            <p v-else class="mt-3 text-sm text-muted-foreground">A staff account cannot create a Customer order.</p>
            <p class="mt-3 rounded bg-page px-3 py-2 text-[10px] text-muted-foreground">SERVICE · Internal simulated delivery · €0.00</p>
          </section>
          <section class="flex flex-col rounded-2xl border bg-card p-6 shadow-sm">
            <h2 class="text-lg font-bold">Ready to create?</h2>
            <p class="mt-2 text-xs text-muted-foreground">Confirm creates a PREORDER, reserves stock, and freezes these lines.</p>
            <p class="mt-4 text-[10px] font-bold text-muted-foreground">ORDER EMAIL (READ-ONLY)</p>
            <div class="mt-2 flex h-10 items-center rounded border bg-page px-4 text-xs">{{ session.me?.email ?? email }}</div>
            <LoadingButton
              class="mt-4 h-12 font-bold"
              :disabled="!preview.data?.canConfirm"
              :loading="submitting"
              type="button"
              @click="confirmPreorder"
            >
              Confirm and create PREORDER
            </LoadingButton>
            <p v-if="session.isStaff" class="mt-2 text-[10px] text-muted-foreground">Staff variant: this control is disabled. A staff account cannot create a Customer order.</p>
            <Button class="mt-3 h-11 font-bold" variant="outline" as-child>
              <RouterLink to="/cart">Back to cart</RouterLink>
            </Button>
            <p class="mt-4 text-center text-[10px] text-muted-foreground">No shipping fee · No discount</p>
          </section>
        </div>
      </div>
      <CheckoutAddAddressDialog v-model:open="addressOpen" @saved="onAddressSaved" />
    </main>
  </StorefrontLayout>
</template>
