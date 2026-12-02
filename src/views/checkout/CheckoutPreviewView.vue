<script setup lang="ts">
import { createAddress, getAddresses } from '@/api/account'
import { getCart, validateGuestCart } from '@/api/cart'
import { previewCheckout } from '@/api/checkout'
import { ApiError } from '@/api/errors'
import AddressFormFields from '@/components/account/AddressFormFields.vue'
import ItemsAndTotals from '@/components/checkout/ItemsAndTotals.vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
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
const addressError = ref<string | null>(null)
const newAddress = reactive({
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  postalCode: '',
  country: 'FR',
})

function emptyAddress() {
  return { fullName: '', line1: '', line2: '', city: '', postalCode: '', country: 'FR' }
}

function openNewAddress(): void {
  Object.assign(newAddress, emptyAddress())
  addressError.value = null
  addressOpen.value = true
}

async function saveNewAddress(): Promise<void> {
  addressError.value = null
  try {
    const created = await createAddress({ ...newAddress, country: 'FR' })
    addressOpen.value = false
    await addresses.refetch()
    addressId.value = created.id
  } catch (cause) {
    addressError.value = cause instanceof ApiError ? cause.message : 'Unable to save this address.'
  }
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
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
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
      <Dialog v-model:open="addressOpen">
        <DialogContent class="max-w-180 p-8">
          <DialogHeader>
            <DialogTitle class="text-2xl">Add delivery address</DialogTitle>
          </DialogHeader>
          <p class="text-sm text-muted-foreground">This address is saved to your account and used for this order.</p>
          <p v-if="addressError" class="mt-3 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">{{ addressError }}</p>
          <form class="mt-4 space-y-4" @submit.prevent="saveNewAddress">
            <AddressFormFields v-model="newAddress" />
            <div class="flex justify-end gap-3 border-t pt-6">
              <Button variant="outline" class="h-12 w-28 font-bold" type="button" @click="addressOpen = false">Cancel</Button>
              <Button class="h-12 w-32 font-bold" type="submit">Save address</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  </div>
</template>
