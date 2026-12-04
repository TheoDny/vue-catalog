<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { getStaffRestock, staffMutate } from '@/api/staff'
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
import { ConfirmActionDialog } from '@/components/states'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { confirm } from '@/lib/confirm'
import { clampAccepted } from '@/lib/staff/restock/restockAccepted'
import { restockDecisionLabel, restockVersion, staffDateTime } from '@/lib/staff/restock/restockDisplay'
import { staffList, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand, staffProductName, staffProductThumbUrl } from '@/lib/staff/product/staffProductIdentity'
import { toastFailure, toastSuccess } from '@/lib/toasts'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.restockId))
const query = useReactiveQuery({
  queryKey: computed(() => ['staff-restock', id.value]),
  queryFn: () => getStaffRestock(id.value),
})
const row = computed(() => (query.data ?? {}) as StaffRow)
const lines = computed(() => {
  const data = row.value
  return staffList(data, 'lines').length ? staffList(data, 'lines') : staffList(data, 'items')
})
const accepted = reactive<Record<string, number>>({})
const decisionOpen = ref(false)

watch(
  lines,
  (items) => {
    for (const line of items) {
      const productId = staffStr(line, 'productId', staffStr(line, 'id'))
      const ordered = staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')
      if (accepted[productId] == null) accepted[productId] = ordered
    }
  },
  { immediate: true },
)

const orderedTotal = computed(() =>
  lines.value.reduce((sum, line) => sum + (staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')), 0),
)
const acceptedTotal = computed(() =>
  lines.value.reduce((sum, line) => {
    const productId = staffStr(line, 'productId', staffStr(line, 'id'))
    const ordered = staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')
    return sum + clampAccepted(ordered, accepted[productId] ?? ordered)
  }, 0),
)
const outcome = computed(() => restockDecisionLabel(orderedTotal.value, acceptedTotal.value))
const outcomeClass = computed(() => {
  if (outcome.value === 'REFUSED') return 'border-destructive/30 bg-[#fdecec] text-destructive'
  if (outcome.value === 'PARTIALLY ACCEPTED') return 'border-[#f5c96d] bg-[#fff8ea] text-[#a45d12]'
  return 'border-[#b8ddc8] bg-[#e8f6ee] text-primary'
})

function decisionBody(quantities: Record<string, number>): { version: number; accepted: { productId: string; acceptedQuantity: number }[] } {
  return {
    version: restockVersion(row.value),
    accepted: lines.value.map((line) => {
      const productId = staffStr(line, 'productId', staffStr(line, 'id'))
      const ordered = staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')
      return {
        productId,
        acceptedQuantity: clampAccepted(ordered, Object.hasOwn(quantities, productId) ? quantities[productId] : ordered),
      }
    }),
  }
}

async function submit(): Promise<void> {
  try {
    await staffMutate(`/staff/restocks/${id.value}/decision`, 'POST', decisionBody(accepted))
    toastSuccess('restock-accepted')
    decisionOpen.value = false
    await router.push(`/staff/restocks/${id.value}`)
  } catch (cause) {
    toastFailure(cause, 'Unable to accept restock.')
  }
}

async function refuse(): Promise<void> {
  const ok = await confirm({
    title: 'Refuse this restock?',
    description: 'Every accepted quantity will be recorded as 0. Stock will not increase. This decision is final and cannot return to Draft.',
    confirmLabel: 'Refuse',
    cancelLabel: 'Keep editing',
  })
  if (!ok) return
  const zeros: Record<string, number> = {}
  for (const line of lines.value) {
    zeros[staffStr(line, 'productId', staffStr(line, 'id'))] = 0
  }
  try {
    await staffMutate(`/staff/restocks/${id.value}/decision`, 'POST', decisionBody(zeros))
    toastSuccess('restock-refused')
    await router.push(`/staff/restocks/${id.value}`)
  } catch (cause) {
    toastFailure(cause, 'Unable to refuse restock.')
  }
}
</script>

<template>
  <StaffResourceView title="Supplier decision" subtitle="Confirm accepted quantities once" :loading="query.isPending">
    <p v-if="staffStr(row, 'status').toUpperCase() !== 'SENT'" class="text-sm text-muted-foreground">This restock is not awaiting a decision.</p>
    <template v-else>
      <section class="rounded-xl border bg-card p-6">
        <div class="flex items-center gap-3">
          <h2 class="text-xl font-bold">{{ staffStr(row, 'reference', id) }}</h2>
          <span class="inline-flex h-7 items-center rounded-full bg-[#e8f0ff] px-3 text-xs font-bold text-[#185fa5]">SENT</span>
        </div>
        <p class="mt-2 text-sm text-muted-foreground">
          Supplier: {{ staffStr(row, 'supplierName', staffStr(row, 'supplier')) }}
          · {{ staffDateTime(row.sentAt ?? row.updatedAt) }}
        </p>
        <div class="mt-5 grid h-10 grid-cols-4 items-center rounded-md bg-page px-4 text-xs font-bold text-muted-foreground">
          <span>PRODUCT</span>
          <span>ORDERED</span>
          <span>ACCEPTED</span>
          <span>ORDER COMMENT</span>
        </div>
        <template v-for="(line, index) in lines" :key="staffStr(line, 'productId', staffStr(line, 'id'))">
          <div class="grid grid-cols-4 items-center px-4 py-4">
            <StaffProductIdentity
              :name="staffProductName(line)"
              :brand="staffProductBrand(line)"
              :image-url="staffProductThumbUrl(line)"
              :hint="staffStr(line, 'sku') !== '—' ? `SKU ${staffStr(line, 'sku')}` : ''"
            />
            <p class="text-base font-bold">{{ staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity') }}</p>
            <Input
              class="h-11 w-28 border-primary text-center text-base font-bold"
              :model-value="accepted[staffStr(line, 'productId', staffStr(line, 'id'))]"
              type="number"
              min="0"
              :max="staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')"
              @update:model-value="(value) => {
                const productId = staffStr(line, 'productId', staffStr(line, 'id'))
                const ordered = staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')
                accepted[productId] = clampAccepted(ordered, Number(value))
              }"
            />
            <p class="text-xs text-muted-foreground">{{ staffStr(line, 'comment', '') }}</p>
          </div>
          <div v-if="index < lines.length - 1" class="h-px bg-border" />
        </template>
        <div class="mt-4 flex items-center justify-between rounded-md border px-4 py-4" :class="outcomeClass">
          <div>
            <p class="text-xs font-bold">COMPUTED OUTCOME</p>
            <p class="mt-2 text-lg font-bold">{{ outcome }}</p>
          </div>
          <div class="text-right">
            <p class="text-sm font-bold">{{ acceptedTotal }} units will be added to stock</p>
            <p class="mt-1 text-xs text-muted-foreground">This decision is final and cannot return to Draft.</p>
          </div>
        </div>
      </section>
      <section class="mt-4 flex items-center justify-between rounded-xl border bg-card p-6">
        <p class="text-sm text-muted-foreground">Confirm once after checking every accepted quantity. Stock changes only after confirmation.</p>
        <div class="flex gap-3">
          <Button variant="outline" class="h-11 px-8 font-medium" as-child>
            <RouterLink :to="`/staff/restocks/${id}`">Back</RouterLink>
          </Button>
          <Button variant="outline" class="h-11 px-5 font-medium text-destructive" type="button" @click="refuse">
            Refuse
          </Button>
          <Button class="h-11 px-5 font-medium" type="button" @click="decisionOpen = true">Confirm decision</Button>
        </div>
      </section>
    </template>
    <ConfirmActionDialog
      :open="decisionOpen"
      title="Record supplier decision"
      current-state="SENT"
      resulting-state="ACCEPTED or REFUSED"
      :email-will-be-sent="false"
      :stock-will-change="acceptedTotal > 0"
      :irreversible="true"
      @update:open="(value) => { if (!value) decisionOpen = false }"
      @confirm="submit"
    />
  </StaffResourceView>
</template>
