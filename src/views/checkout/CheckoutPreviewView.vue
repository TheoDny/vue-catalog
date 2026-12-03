<script setup lang="ts">
import { getAddresses, type Address } from '@/api/account'
import { getCart, validateGuestCart } from '@/api/cart'
import { previewCheckout } from '@/api/checkout'
import AddressFormFields from '@/components/account/AddressFormFields.vue'
import CheckoutAddAddressDialog from '@/components/checkout/CheckoutAddAddressDialog.vue'
import ItemsAndTotals from '@/components/checkout/ItemsAndTotals.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { isDefaultAddress } from '@/lib/account/address/addressDefault'
import { checkoutRequest, customerCheckoutReady, guestCheckoutReady } from '@/lib/checkout/checkoutRequest'
import { useCheckoutDraftStore } from '@/stores/checkoutDraft'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const draft = useCheckoutDraftStore()
const router = useRouter()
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
const addressOpen = ref(false)

function openNewAddress(): void {
  addressOpen.value = true
}

async function onAddressSaved(created: Address): Promise<void> {
  await addresses.refetch()
  addressId.value = created.id
}

const cartQuery = useReactiveQuery({
  queryKey: computed(() => ['checkout-cart', session.isGuest]),
  queryFn: async () => (session.isGuest ? validateGuestCart(guestCart.lines) : getCart()),
})
const addresses = useReactiveQuery({
  queryKey: ['addresses'],
  queryFn: getAddresses,
  enabled: computed(() => session.isCustomer),
})

const lines = computed(() => {
  const ids = draft.selectedProductIds
  return (cartQuery.data?.lines ?? [])
    .filter((line) => !ids?.length || ids.includes(line.productId))
    .map((line) => ({ productId: line.productId, quantity: line.quantity }))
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

watch(
  () => preview.isError,
  (failed) => {
    if (!failed) return
    error.value = 'This cart cannot be confirmed yet. Return to the cart if stock changed.'
  },
)

function goConfirm(): void {
  error.value = null
  if (!preview.data?.canConfirm) {
    error.value = session.isStaff
      ? 'A staff account cannot create a Customer order.'
      : 'This preview cannot be confirmed.'
    return
  }
  draft.save(requestBody.value)
  void router.push('/checkout/confirm')
}
</script>

<template>
  <StorefrontLayout>
    <main class="mx-auto max-w-328 px-4 py-8 md:px-16">
      <p class="text-[10px] text-muted-foreground">Home / Cart / Review</p>
      <RouterLink class="mt-2 block text-xs font-bold text-primary" to="/cart">← Back to cart</RouterLink>
      <h1 class="mt-3 text-3xl font-extrabold">Review before you confirm</h1>
      <p class="mt-2 text-xs text-muted-foreground">Nothing is created or reserved until you confirm. Live values freeze on Confirm.</p>
      <p v-if="error" class="mt-4 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">{{ error }}</p>
      <div class="mt-8 grid gap-6 lg:grid-cols-[1fr_--spacing(108.5)]">
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <ItemsAndTotals
            v-if="preview.data"
            :lines="preview.data.lines"
            :total-ttc="preview.data.totalTtc"
            :total-ht="preview.data.totalHt"
            :total-vat="preview.data.totalVat"
            :delivery-fee="preview.data.deliveryFee ?? 0"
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
            <Button class="mt-4 h-12 font-bold" :disabled="!preview.data?.canConfirm" type="button" @click="goConfirm">
              Confirm and create PREORDER
            </Button>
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
