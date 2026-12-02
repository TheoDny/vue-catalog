<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { cancelOrder, getAccountOrder, payOrder } from '@/api/account'
import OrderSnapshot from '@/components/account/OrderSnapshot.vue'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { PageSkeleton } from '@/components/states'
import { toastSuccess } from '@/lib/toasts'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'
import { staffNum, staffStatusClass, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { formatReservation } from '@/lib/checkout/reservationClock'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const session = useSessionStore()
const orderId = computed(() => String(route.params.orderId))
const order = useReactiveQuery({
  queryKey: computed(() => ['account-order', orderId.value]),
  queryFn: () => getAccountOrder(orderId.value),
})
const row = computed(() => (order.data ?? {}) as StaffRow)
const status = computed(() => staffStr(row.value, 'status').toUpperCase())
const actions = computed(() => {
  const raw = row.value.actions
  return Array.isArray(raw) ? raw.map((item) => String(item).toUpperCase()) : []
})

function allowed(name: string, fallback: boolean): boolean {
  if (!canConfirmPreorder(session.isStaff, 1)) return false
  if (!actions.value.length) return fallback
  return actions.value.some((item) => item.replace(/\s+/g, '_').includes(name))
}

const canPay = computed(() => allowed('PAY', status.value === 'PREORDER'))
const canCancelPreorder = computed(
  () => allowed('CANCEL_PREORDER', status.value === 'PREORDER') || (allowed('CANCEL', false) && status.value === 'PREORDER'),
)
const canCancelPlaced = computed(() => allowed('CANCEL_PLACED', status.value === 'PLACED'))
const seconds = computed(() => staffNum(row.value, 'reservationSecondsLeft'))

async function pay(): Promise<void> {
  await payOrder(orderId.value)
  toastSuccess('saved')
  await order.refetch()
}

async function cancel(): Promise<void> {
  await cancelOrder(orderId.value)
  await order.refetch()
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
      <p v-if="status === 'PREORDER'" class="mt-2 text-sm">Reservation {{ formatReservation(seconds) }} left</p>
      <div class="mt-4">
        <OrderSnapshot :row="row" />
      </div>
      <div v-if="canPay || canCancelPreorder || canCancelPlaced" class="mt-6 flex gap-3">
        <Button v-if="canPay" class="h-12 font-bold" type="button" @click="pay">Pay</Button>
        <Button v-if="canCancelPreorder || canCancelPlaced" variant="outline" class="h-12 font-bold" type="button" @click="cancel">
          {{ canCancelPlaced && !canCancelPreorder ? 'Cancel order' : 'Cancel PREORDER' }}
        </Button>
      </div>
    </template>
  </AccountLayout>
</template>
