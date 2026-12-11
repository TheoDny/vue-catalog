<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { cancelOrder, getAccountOrder, payOrder } from '@/api/account'
import OrderSnapshot from '@/components/account/OrderSnapshot.vue'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { LoadingButton } from '@/components/ui/button'
import { PageSkeleton } from '@/components/states'
import { paidOrderPath } from '@/lib/checkout/paidOrderPath'
import { toastSuccess } from '@/lib/toasts'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'
import { staffOrderHasAction } from '@/lib/staff/order/staffOrderDetail'
import { staffNum, staffStatusClass, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { useReservationClock } from '@/composables/useReservationClock'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const orderId = computed(() => String(route.params.orderId))
const order = useReactiveQuery({
  queryKey: computed(() => ['account-order', orderId.value]),
  queryFn: () => getAccountOrder(orderId.value),
})
const row = computed(() => (order.data ?? {}) as StaffRow)
const status = computed(() => staffStr(row.value, 'status').toUpperCase())
function allowed(name: string, fallback: boolean): boolean {
  if (!canConfirmPreorder(session.isStaff, 1)) return false
  return staffOrderHasAction(row.value, name, fallback)
}

const canPay = computed(() => allowed('PAY', status.value === 'PREORDER'))
const canCancelPreorder = computed(() => allowed('CANCEL_PREORDER', status.value === 'PREORDER'))
const canCancelPlaced = computed(() => allowed('CANCEL_PLACED', status.value === 'PLACED'))
const paying = ref(false)
const cancelling = ref(false)
const clock = useReservationClock(
  () => row.value.expiresAt,
  () => staffNum(row.value, 'reservationSecondsLeft'),
)

async function pay(): Promise<void> {
  paying.value = true
  try {
    await payOrder(orderId.value)
    toastSuccess('saved')
    const path = paidOrderPath({}, orderId.value)
    if (path) await router.replace(path)
    await order.refetch()
  } finally {
    paying.value = false
  }
}

async function cancel(): Promise<void> {
  cancelling.value = true
  try {
    await cancelOrder(orderId.value)
    await order.refetch()
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <AccountLayout>
    <PageSkeleton v-if="order.isPending" />
    <template v-else-if="order.data">
      <p class="text-[10px] text-muted-foreground">
        Home / My account / My orders / {{ staffStr(row, 'reference') }}
      </p>
      <RouterLink class="mt-2 block text-xs font-bold text-primary" to="/account/orders">← Back to my orders</RouterLink>
      <div class="mt-2 flex flex-wrap items-center gap-3">
        <h1 class="text-[32px] font-extrabold leading-none">Order {{ staffStr(row, 'reference') }}</h1>
        <span class="inline-flex h-7 items-center rounded-full px-3 text-[10px] font-extrabold" :class="staffStatusClass(status)">
          {{ status }}
        </span>
      </div>
      <p class="mt-2 text-xs text-muted-foreground">Commercial information below is a fixed snapshot.</p>
      <p v-if="status === 'PREORDER'" class="mt-2 text-sm tabular-nums">Reservation {{ clock.label }} left</p>
      <div class="mt-4">
        <OrderSnapshot :row="row" />
      </div>
      <div v-if="canPay || canCancelPreorder || canCancelPlaced" class="mt-6 flex gap-3">
        <LoadingButton
          v-if="canPay"
          class="h-12 font-bold"
          type="button"
          :loading="paying"
          :disabled="cancelling"
          @click="pay"
        >
          Pay
        </LoadingButton>
        <LoadingButton
          v-if="canCancelPreorder || canCancelPlaced"
          variant="outline"
          class="h-12 font-bold"
          type="button"
          :loading="cancelling"
          :disabled="paying"
          @click="cancel"
        >
          {{ canCancelPlaced && !canCancelPreorder ? 'Cancel order' : 'Cancel PREORDER' }}
        </LoadingButton>
      </div>
    </template>
  </AccountLayout>
</template>
