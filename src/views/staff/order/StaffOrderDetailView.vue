<script setup lang="ts">
import { getStaffOrder, staffMutate } from '@/api/staff'
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
import { ConfirmActionDialog, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { staffNum, staffStatusClass, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
  formatStaffEur,
  staffOrderAddress,
  staffOrderCancelClosed,
  staffOrderContact,
  staffOrderDeliverySummary,
  staffOrderFulfilment,
  staffOrderHasAction,
  staffOrderLifecycle,
  staffOrderLineViews,
  staffOrderPaymentLabel,
  staffOrderPlacedCopy,
  staffOrderPlacedStamp,
  staffOrderTimeline,
  staffOrderVatLabel,
  type StaffOrderAction,
} from '@/lib/staff/order/staffOrderDetail'
import { toastFailure, toastSuccess, type ToastSuccessKind } from '@/lib/toasts'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.orderId))
const query = useReactiveQuery({
  queryKey: computed(() => ['staff-order', id.value]),
  queryFn: () => getStaffOrder(id.value),
})
const row = computed(() => (query.data ?? {}) as StaffRow)
const lines = computed(() => staffOrderLineViews(row.value))
const confirm = ref<StaffOrderAction | null>(null)
const motive = ref('')
const status = computed(() => staffStr(row.value, 'status').toUpperCase())
const fulfilment = computed(() => staffOrderFulfilment(row.value, id.value, status.value))
const timeline = computed(() => staffOrderTimeline(row.value, status.value))
const lifecycle = computed(() => staffOrderLifecycle(status.value))
const canCancelPlaced = computed(() => staffOrderHasAction(row.value, 'CANCEL_PLACED', status.value === 'PLACED'))
const canCancelPreorder = computed(() => staffOrderHasAction(row.value, 'CANCEL_PREORDER', false))
const cancelClosed = computed(() => staffOrderCancelClosed(status.value))
const motiveOk = computed(() => {
  const length = motive.value.trim().length
  return length >= 1 && length <= 280
})
const cancellationMotive = computed(() => {
  const value = staffStr(row.value, 'cancellationMotive', '')
  return value === '—' ? '' : value
})

function openFulfilment(): void {
  if (fulfilment.value) confirm.value = fulfilment.value
}

function openCancelPlaced(): void {
  confirm.value = {
    title: 'Cancel paid order',
    current: 'PLACED',
    next: 'CANCELLED',
    path: `/staff/orders/${id.value}/cancel`,
    cta: 'Cancel order',
    hint: '',
    footer: '',
    nextHint: '',
    trackingHint: '',
  }
}

function openCancelPreorder(): void {
  confirm.value = {
    title: 'Cancel PREORDER',
    current: 'PREORDER',
    next: 'erased',
    path: `/staff/preorders/${id.value}/cancel`,
    cta: 'Erase PREORDER',
    hint: '',
    footer: '',
    nextHint: '',
    trackingHint: '',
  }
}

function orderActionToast(action: StaffOrderAction): ToastSuccessKind {
  if (action.title === 'Cancel PREORDER') return 'preorder-cancelled'
  if (action.title === 'Cancel paid order') return 'order-cancelled'
  if (action.next === 'PREPARING') return 'order-preparing'
  if (action.next === 'SHIPPED') return 'order-dispatched'
  if (action.next === 'DELIVERED') return 'order-delivered'
  return 'saved'
}

async function run(): Promise<void> {
  const action = confirm.value
  if (!action) return
  const erasing = action.title === 'Cancel PREORDER'
  const cancelling = action.title === 'Cancel paid order'
  if ((erasing || cancelling) && !motiveOk.value) return
  try {
    const result = await staffMutate<Record<string, unknown>>(
      action.path,
      'POST',
      erasing || cancelling ? { motive: motive.value.trim() } : undefined,
    )
    toastSuccess(orderActionToast(action))
    confirm.value = null
    motive.value = ''
    if (erasing && result?.deleted === true) {
      await router.push('/staff/orders')
      return
    }
    await query.refetch()
  } catch (cause) {
    toastFailure(cause, 'Unable to update this order.')
  }
}
</script>

<template>
  <StaffLayout>
    <PageSkeleton v-if="query.isPending" variant="table" />
    <template v-else>
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="flex items-center gap-3">
            <h1 class="text-[26px] font-bold leading-none">Order {{ staffStr(row, 'reference', id) }}</h1>
            <span
              class="inline-flex h-7 min-w-23.5 items-center justify-center rounded-full px-3 text-xs font-bold"
              :class="staffStatusClass(status)"
            >
              {{ status }}
            </span>
          </div>
          <p class="mt-1 text-xs text-[#44524c]">{{ staffOrderPlacedCopy(row, status) }}</p>
        </div>
        <div v-if="fulfilment" class="text-right">
          <Button class="h-9 min-w-27.75 rounded-[7px] text-xs font-bold" type="button" @click="openFulfilment">
            {{ fulfilment.cta }}
          </Button>
          <p class="mt-2 text-[10.5px] text-muted-foreground">{{ fulfilment.nextHint }}</p>
        </div>
      </div>

      <div class="mt-4 grid gap-3 lg:grid-cols-[1.1fr_1fr_1.28fr]">
        <article class="rounded-md border bg-card px-5 py-4">
          <div class="flex justify-between">
            <h2 class="text-base font-bold">Shopper snapshot</h2>
            <span class="text-[10.5px] text-muted-foreground">Immutable</span>
          </div>
          <p class="mt-3 text-[10px] font-bold tracking-[0.6px] text-[#718078]">CONTACT</p>
          <p class="mt-1 text-xs font-bold">{{ staffOrderContact(row) }}</p>
          <p class="mt-3 text-[10px] font-bold tracking-[0.6px] text-[#718078]">DELIVERY ADDRESS AT CHECKOUT</p>
          <p class="mt-1 text-xs text-[#44524c]">{{ staffOrderAddress(row) }}</p>
        </article>
        <article class="rounded-md border bg-card px-5 py-4">
          <h2 class="text-base font-bold">Order record</h2>
          <div class="mt-3 flex justify-between">
            <span class="text-[10px] font-bold tracking-[0.6px] text-[#718078]">ORDER REFERENCE</span>
            <span class="text-xs font-bold">{{ staffStr(row, 'reference', id) }}</span>
          </div>
          <div class="mt-2 flex justify-between text-xs">
            <span class="text-[#44524c]">Payment</span>
            <span class="font-bold">{{ staffOrderPaymentLabel(status) }}</span>
          </div>
          <div class="mt-2 flex justify-between text-xs">
            <span class="text-[#44524c]">Delivery</span>
            <span class="max-w-50 text-right font-bold">{{ staffOrderDeliverySummary(row) }}</span>
          </div>
        </article>
        <article v-if="fulfilment" class="rounded-md border border-[#b7d8cb] bg-[#f2f9f6] px-5 py-4">
          <div class="flex justify-between gap-3">
            <h2 class="text-base font-bold">{{ fulfilment.title }}</h2>
            <span class="shrink-0 text-[10.5px] text-muted-foreground">{{ fulfilment.trackingHint }}</span>
          </div>
          <div class="mt-3 flex items-start justify-between gap-4">
            <p class="max-w-60 text-xs text-[#44524c]">{{ fulfilment.hint }}</p>
            <Button class="h-10.5 min-w-30 shrink-0 rounded-[7px] px-3 text-xs font-bold" type="button" @click="openFulfilment">
              {{ fulfilment.cta }}
            </Button>
          </div>
          <p class="mt-4 text-[10.5px] text-muted-foreground">{{ fulfilment.footer }}</p>
        </article>
        <article v-else class="rounded-md border bg-page px-5 py-4">
          <h2 class="text-base font-bold">Fulfilment</h2>
          <p class="mt-3 text-xs text-[#44524c]">No further fulfilment step on this status.</p>
        </article>
      </div>

      <section class="mt-3 rounded-md border bg-card px-5 py-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-bold">Frozen line snapshots</h2>
          <span class="flex h-6.25 items-center rounded-full bg-[#f2f4f3] px-4 text-[10.5px] text-muted-foreground">
            No line or price editing
          </span>
        </div>
        <div class="mt-4 flex text-[10px] font-bold tracking-[0.6px] text-[#718078]">
          <span class="min-w-0 flex-[2.4]">PRODUCT AT CHECKOUT</span>
          <span class="w-43">QTY x UNIT HT</span>
          <span class="w-34">VAT</span>
          <span class="w-32.5">LINE HT</span>
          <span class="grow text-right">LINE TTC</span>
        </div>
        <div v-for="(line, index) in lines" :key="index" class="mt-2 flex items-center border-t py-3 text-xs first:mt-2">
          <div class="min-w-0 flex-[2.4]">
            <StaffProductIdentity
              :name="line.name"
              :brand="line.brand"
              :image-url="line.imageUrl"
              :hint="line.skuHint"
            />
          </div>
          <p class="w-43 text-[#44524c]">{{ line.qtyUnitHt }}</p>
          <p class="w-34 text-[#44524c]">{{ line.vat }}</p>
          <p class="w-32.5 font-bold">{{ line.lineHt }}</p>
          <p class="grow text-right font-bold">{{ line.lineTtc }}</p>
        </div>
        <p v-if="!lines.length" class="mt-2 border-t py-6 text-sm text-muted-foreground">No frozen lines on this order.</p>
      </section>

      <div class="mt-3 grid gap-4 lg:grid-cols-[1fr_--spacing(140.5)]">
        <section class="rounded-md border bg-card px-5 py-4">
          <div class="flex justify-between">
            <h2 class="text-base font-bold">Order timeline</h2>
            <span class="text-[10.5px] text-muted-foreground">Actors and timestamps</span>
          </div>
          <div class="relative mt-6 ml-2.5 border-l-2 border-[#b7d8cb] pl-7">
            <div v-for="(item, index) in timeline" :key="index" class="relative min-h-15.5 pb-2">
              <span
                class="absolute top-0.5 -left-8.75 size-3.5 rounded-full"
                :class="item.pending ? 'border-2 border-[#175cd3] bg-card' : 'bg-primary'"
              />
              <p class="text-xs font-bold">{{ item.title }}</p>
              <p class="mt-1 text-[10.5px] text-muted-foreground">{{ item.detail }}</p>
            </div>
          </div>
          <div class="mt-2 rounded bg-page p-3">
            <p class="text-[10px] font-bold tracking-[0.6px] text-[#718078]">ORDER LIFECYCLE</p>
            <p class="mt-2 text-xs text-[#44524c]">
              {{ lifecycle.current }}
              <template v-if="lifecycle.next">
                <span class="text-[10.5px] text-muted-foreground"> -&gt; </span>
                {{ lifecycle.next }}
              </template>
              <template v-if="lifecycle.pending">
                <span class="text-[10.5px] text-muted-foreground"> -&gt; </span>
                <span class="text-[10.5px] text-muted-foreground">{{ lifecycle.pending }}</span>
              </template>
            </p>
          </div>
        </section>
        <div class="flex flex-col gap-4">
          <section class="rounded-md border bg-card px-5 py-4">
            <div class="flex justify-between">
              <h2 class="text-base font-bold">Totals</h2>
              <span class="text-[10.5px] text-muted-foreground">EUR / frozen at checkout</span>
            </div>
            <div class="mt-4 flex justify-between text-xs">
              <span class="text-[#44524c]">Items HT</span>
              <span class="font-bold">{{ formatStaffEur(staffNum(row, 'totalHt')) }}</span>
            </div>
            <div class="mt-3 flex justify-between text-xs">
              <span class="text-[#44524c]">Delivery fee</span>
              <span class="font-bold">{{ formatStaffEur(staffNum(row, 'deliveryFee')) }}</span>
            </div>
            <div class="mt-3 flex justify-between text-xs">
              <span class="text-[#44524c]">Total HT</span>
              <span class="font-bold">{{ formatStaffEur(staffNum(row, 'totalHt')) }}</span>
            </div>
            <div class="mt-3 flex justify-between text-xs">
              <span class="text-[#44524c]">{{ staffOrderVatLabel(row) }}</span>
              <span class="font-bold">{{ formatStaffEur(staffNum(row, 'totalVat')) }}</span>
            </div>
            <div class="mt-3 h-px bg-[#eef1ef]" />
            <div class="mt-4 flex items-baseline justify-between">
              <span class="text-sm font-bold">Total TTC</span>
              <span class="text-lg font-bold">{{ formatStaffEur(staffNum(row, 'totalTtc')) }}</span>
            </div>
            <p class="mt-2 text-[10.5px] text-muted-foreground">
              {{ staffOrderPlacedStamp(row, status) }} / No payment action available to staff
            </p>
          </section>
          <section v-if="cancelClosed" class="rounded-md border bg-page px-5 py-4">
            <h2 class="text-base font-bold">Cancellation closed</h2>
            <p class="mt-3 text-xs text-[#44524c]">Cancellation is unavailable after the PREPARING step has started.</p>
            <p class="mt-2 text-[10.5px] text-muted-foreground">
              {{
                status === 'SHIPPED'
                  ? 'This order can only move to DELIVERED.'
                  : status === 'DELIVERED'
                    ? 'This sale order is complete.'
                    : 'This order can only move to SHIPPED, then DELIVERED.'
              }}
            </p>
          </section>
          <section v-else-if="canCancelPlaced" class="rounded-md border bg-page px-5 py-4">
            <h2 class="text-base font-bold">Cancel PLACED order</h2>
            <p class="mt-3 text-xs text-[#44524c]">Motive is required. Stock is restored and the order is retained as CANCELLED.</p>
            <Input v-model="motive" class="mt-3" placeholder="Cancellation motive (1–280 characters)" />
            <Button class="mt-3 font-bold" variant="destructive" type="button" :disabled="!motiveOk" @click="openCancelPlaced">
              Cancel order
            </Button>
          </section>
          <section v-else-if="canCancelPreorder" class="rounded-md border bg-page px-5 py-4">
            <h2 class="text-base font-bold">Cancel PREORDER</h2>
            <p class="mt-3 text-xs text-[#44524c]">
              Admin only. The order is permanently erased. No email is sent and lines are not restored to a cart.
            </p>
            <Input v-model="motive" class="mt-3" placeholder="Confirmation motive (1–280 characters)" />
            <Button class="mt-3 font-bold" variant="destructive" type="button" :disabled="!motiveOk" @click="openCancelPreorder">
              Erase PREORDER
            </Button>
          </section>
          <section v-else-if="status === 'CANCELLED'" class="rounded-md border bg-page px-5 py-4">
            <h2 class="text-base font-bold">Cancelled</h2>
            <p class="mt-3 text-xs text-[#44524c]">{{ cancellationMotive || 'This sale order is retained as CANCELLED.' }}</p>
          </section>
        </div>
      </div>
    </template>
    <ConfirmActionDialog
      :open="!!confirm"
      :title="confirm?.title ?? ''"
      :current-state="confirm?.current ?? ''"
      :resulting-state="confirm?.next ?? ''"
      :email-will-be-sent="confirm?.title !== 'Cancel PREORDER'"
      :stock-will-change="confirm?.title === 'Cancel paid order'"
      :irreversible="true"
      :erase-permanently="confirm?.title === 'Cancel PREORDER'"
      @update:open="
        (open) => {
          if (!open) confirm = null
        }
      "
      @confirm="run"
    />
  </StaffLayout>
</template>
