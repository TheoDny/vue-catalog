<script setup lang="ts">
import { cancelUnpaidPreorder, getUnpaidPreorder, payUnpaidPreorder } from '@/api/checkout'
import { ApiError } from '@/api/errors'
import ItemsAndTotals from '@/components/checkout/ItemsAndTotals.vue'
import { accessCopy, AccessState, PageSkeleton } from '@/components/states'
import { LoadingButton } from '@/components/ui/button'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { useReservationClock } from '@/composables/useReservationClock'
import { paidOrderPath } from '@/lib/checkout/paidOrderPath'
import { pendingContact } from '@/lib/checkout/pendingContact'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'
import { staffList, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand, staffProductThumbUrl } from '@/lib/staff/product/staffProductIdentity'
import { toastSuccess } from '@/lib/toasts'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const guestCart = useGuestCartStore()
const payError = ref<string | null>(null)
const paying = ref(false)
const cancelling = ref(false)
const token = computed(() => String(route.params.token))
const query = useReactiveQuery({
  queryKey: computed(() => ['unpaid', token.value]),
  queryFn: () => getUnpaidPreorder(token.value),
  retry: false,
})
const row = computed(() => (query.data ?? {}) as StaffRow)
const lines = computed(() =>
  staffList(row.value, 'lines').map((line) => ({
    name: staffStr(line, 'name'),
    brand: staffProductBrand(line),
    quantity: staffNum(line, 'quantity') || 1,
    imageUrl: staffProductThumbUrl(line) ?? '',
    lineTtc: staffNum(line, 'lineTtc'),
    unitTtc: staffNum(line, 'unitTtc'),
    vatPercentage: staffNum(line, 'vatPercentage'),
  })),
)
const clock = useReservationClock(
  () => row.value.expiresAt,
  () => staffNum(row.value, 'reservationSecondsLeft'),
)
const contact = computed(() => pendingContact(row.value))
const canPay = computed(() => canConfirmPreorder(session.isStaff, 1))

async function pay(): Promise<void> {
  payError.value = null
  if (!canPay.value) {
    payError.value = 'A staff account cannot pay for a Customer order.'
    return
  }
  paying.value = true
  try {
    const paid = await payUnpaidPreorder(token.value)
    toastSuccess('saved')
    const path = paidOrderPath(paid)
    if (!path) {
      payError.value = 'Payment succeeded but this order cannot be opened yet.'
      return
    }
    await router.push(path)
  } catch (error) {
    if (error instanceof ApiError && error.code === 'PRODUCT_HIDDEN') {
      payError.value = 'Pay is refused while a product on this order remains hidden.'
      return
    }
    payError.value = error instanceof ApiError ? error.message : 'Unable to pay this PREORDER.'
  } finally {
    paying.value = false
  }
}

async function cancel(): Promise<void> {
  payError.value = null
  cancelling.value = true
  try {
    const result = await cancelUnpaidPreorder(token.value)
    for (const line of result.restoredLines ?? []) {
      guestCart.add(line.productId, line.quantity)
    }
    await router.push('/cart')
  } catch (error) {
    payError.value = error instanceof ApiError ? error.message : 'Unable to cancel this PREORDER.'
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <StorefrontLayout>
    <PageSkeleton v-if="query.isPending" class="mx-auto max-w-lg px-4 py-8" />
    <AccessState v-else-if="query.isError" v-bind="accessCopy.notFound" />
    <main v-else class="mx-auto max-w-328 px-4 py-8 md:px-16">
      <p class="text-[10px] text-muted-foreground">Checkout / PREORDER</p>
      <div class="mt-2 flex flex-wrap items-center gap-3">
        <h1 class="text-3xl font-extrabold">Your items are reserved</h1>
        <span class="inline-flex h-6.75 items-center rounded-full bg-[#fff1d7] px-3 text-[10px] font-extrabold text-[#a45d12]">PREORDER</span>
      </div>
      <p class="mt-2 text-xs text-muted-foreground">Complete payment before the 24-hour reservation expires. Lines below are a frozen snapshot.</p>
      <div class="mt-6 grid gap-6 lg:grid-cols-[1fr_--spacing(108.5)]">
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <ItemsAndTotals
            :lines="lines"
            :total-ttc="staffNum(row, 'totalTtc')"
            :total-vat="staffNum(row, 'totalVat')"
            :delivery-fee="staffNum(row, 'deliveryFee')"
            delivery-service-label="Delivery"
          />
        </section>
        <div class="flex flex-col gap-4">
          <section class="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 class="text-lg font-bold">Reservation</h2>
            <p class="mt-2 text-[10px] font-bold uppercase text-muted-foreground">Time remaining</p>
            <p class="mt-1 text-3xl font-extrabold tabular-nums">{{ clock.label }}</p>
            <p class="mt-2 text-[10px] text-muted-foreground">Stock is held only for this order until payment, cancellation, or expiry.</p>
          </section>
          <section class="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 class="text-lg font-bold">Delivery address & Contact</h2>
            <div class="mt-4">
              <p class="text-xs font-bold">{{ contact.fullName }}</p>
              <p class="mt-1 text-xs text-muted-foreground">{{ contact.line1 }}</p>
              <p v-if="contact.line2 && contact.line2 !== '—'" class="text-xs text-muted-foreground">{{ contact.line2 }}</p>
              <p class="text-xs text-muted-foreground">{{ contact.postalCode }} {{ contact.city }}, {{ contact.country }}</p>
              <p class="mt-3 text-xs">{{ contact.email }}</p>
            </div>
          </section>
          <aside class="rounded-2xl border bg-card p-6">
            <p v-if="payError" class="mb-4 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">{{ payError }}</p>
            <LoadingButton
              v-if="canPay"
              class="h-12 w-full font-bold"
              type="button"
              :loading="paying"
              :disabled="cancelling"
              @click="pay"
            >
              Pay
            </LoadingButton>
            <p v-else class="text-sm">A staff account cannot pay for a Customer order.</p>
            <LoadingButton
              class="mt-3 h-12 w-full font-bold"
              variant="outline"
              type="button"
              :loading="cancelling"
              :disabled="paying"
              @click="cancel"
            >
              Cancel PREORDER
            </LoadingButton>
          </aside>
        </div>
      </div>
    </main>
  </StorefrontLayout>
</template>
