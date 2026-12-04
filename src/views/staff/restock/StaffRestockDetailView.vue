<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { getStaffProducts, getStaffRestock, getStaffSupplier, staffMutate } from '@/api/staff'
import StaffProductIdentity from '@/components/staff/StaffProductIdentity.vue'
import StaffProductPickerDialog from '@/components/staff/StaffProductPickerDialog.vue'
import { ConfirmActionDialog, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { staffList, staffNum, staffRows, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductsQuery } from '@/lib/staff/product/staffProductQuery'
import {
  isRestockSendConflict,
  isRestockTerminal,
  restockAcceptedUnits,
  restockOrderedUnits,
  restockProductMeta,
  restockStatusClass,
  restockVersion,
  staffDateTime,
} from '@/lib/staff/restock/restockDisplay'
import { mergeSupplierProducts, supplierLinkedRows } from '@/lib/staff/supplier/staffSupplierDetail'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const session = useSessionStore()
const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.restockId))
const query = useReactiveQuery({
  queryKey: computed(() => ['staff-restock', id.value]),
  queryFn: () => getStaffRestock(id.value),
})
const row = computed(() => (query.data ?? {}) as StaffRow)
const status = computed(() => staffStr(row.value, 'status', 'DRAFT').toUpperCase())
const supplierId = computed(() => staffStr(row.value, 'supplierId', ''))
const supplierDraftEnabled = computed(() => Boolean(supplierId.value) && status.value === 'DRAFT')
const supplier = useReactiveQuery({
  queryKey: computed(() => ['staff-supplier', supplierId.value]),
  queryFn: () => getStaffSupplier(supplierId.value),
  enabled: supplierDraftEnabled,
})
const coverage = useReactiveQuery({
  queryKey: computed(() => ['staff-products-supplier', supplierId.value]),
  queryFn: () => getStaffProducts(staffProductsQuery({ supplier: supplierId.value, page: 1 })),
  enabled: supplierDraftEnabled,
})
const linkedProducts = computed(() => {
  const data = (supplier.data ?? {}) as StaffRow
  const linked = supplierLinkedRows(data)
  const thin = linked.length ? linked : staffList(data, 'items')
  return mergeSupplierProducts(thin, staffRows(coverage.data?.items))
})
const draftLines = reactive<{ productId: string; orderedQuantity: number; comment: string }[]>([])
const addOpen = ref(false)
const confirmSend = ref(false)
const confirmDelete = ref(false)

watch(
  () => query.data,
  (data) => {
    if (!data) return
    const lines = staffList(data as StaffRow, 'lines').length
      ? staffList(data as StaffRow, 'lines')
      : staffList(data as StaffRow, 'items')
    draftLines.splice(
      0,
      draftLines.length,
      ...lines.map((line) => ({
        productId: staffStr(line, 'productId', staffStr(line, 'id')),
        orderedQuantity: staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity') || 1,
        comment: staffStr(line, 'comment', '') === '—' ? '' : staffStr(line, 'comment', ''),
      })),
    )
  },
  { immediate: true },
)

const displayLines = computed(() => {
  const data = row.value
  return staffList(data, 'lines').length ? staffList(data, 'lines') : staffList(data, 'items')
})
const orderedTotal = computed(() => restockOrderedUnits(displayLines.value))
const acceptedTotal = computed(() => restockAcceptedUnits(displayLines.value))
const draftUnits = computed(() => draftLines.reduce((sum, line) => sum + Math.max(1, line.orderedQuantity), 0))
const comments = computed(() =>
  displayLines.value
    .map((line) => ({
      name: staffStr(line, 'name', staffStr(line, 'productName')),
      comment: staffStr(line, 'comment', ''),
    }))
    .filter((line) => line.comment && line.comment !== '—'),
)
const terminal = computed(() => isRestockTerminal(status.value))

function addLine(productId: string): void {
  if (!productId) return
  if (draftLines.some((line) => line.productId === productId)) return
  draftLines.push({ productId, orderedQuantity: 1, comment: '' })
}

async function addLines(ids: string[]): Promise<void> {
  for (const productId of ids) addLine(productId)
}

const draftProductIds = computed(() => draftLines.map((line) => line.productId))

function addProductHint(product: StaffRow): string {
  const sku = staffStr(product, 'sku', '')
  const stock = staffNum(product, 'stockQuantity') || staffNum(product, 'stock')
  const skuPart = sku && sku !== '—' ? `SKU ${sku}` : ''
  return skuPart ? `${skuPart} · ${stock} on hand` : `${stock} on hand`
}

function draftPatchBody(): { version: number; lines: { productId: string; orderedQuantity: number; comment?: string }[] } {
  return {
    version: restockVersion(row.value),
    lines: draftLines.map((line) => ({
      productId: line.productId,
      orderedQuantity: Math.max(1, line.orderedQuantity),
      comment: session.me?.role === 'EMPLOYEE' ? undefined : line.comment,
    })),
  }
}

async function persistDraft(): Promise<void> {
  await staffMutate(`/staff/restocks/${id.value}`, 'PATCH', draftPatchBody())
  await query.refetch()
}

async function saveDraft(): Promise<void> {
  try {
    await persistDraft()
    toastSuccess('restock-saved')
  } catch (cause) {
    toastFailure(cause, 'Unable to save restock.')
  }
}

async function send(): Promise<void> {
  try {
    try {
      await persistDraft()
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') {
        await query.refetch()
        await persistDraft()
      } else if (!isRestockSendConflict(error)) {
        throw error
      }
    }
    await staffMutate(`/staff/restocks/${id.value}/send`, 'POST')
  } catch (error) {
    await query.refetch()
    const current = staffStr((query.data ?? {}) as StaffRow, 'status', '').toUpperCase()
    if (isRestockSendConflict(error) && current !== 'DRAFT') {
      toastSuccess('restock-sent')
      confirmSend.value = false
      return
    }
    toastFailure(error, 'Unable to send restock.')
    return
  }
  toastSuccess('restock-sent')
  confirmSend.value = false
  await query.refetch()
}

async function removeDraft(): Promise<void> {
  try {
    await staffMutate(`/staff/restocks/${id.value}`, 'DELETE')
    toastSuccess('restock-deleted')
    confirmDelete.value = false
    await router.push('/staff/restocks')
  } catch (cause) {
    toastFailure(cause, 'Unable to delete restock.')
  }
}

function productMeta(productId: string) {
  return restockProductMeta(productId, linkedProducts.value, displayLines.value)
}

function stepDone(step: 'DRAFT' | 'SENT' | 'DECISION'): boolean {
  if (step === 'DRAFT') return true
  if (step === 'SENT') return status.value !== 'DRAFT'
  return terminal.value
}
</script>

<template>
  <StaffLayout>
    <PageSkeleton v-if="query.isPending" variant="table" />
    <template v-else-if="status === 'DRAFT'">
      <h1 class="text-[28px] font-bold">Restock draft</h1>
      <p class="mt-2 text-sm text-muted-foreground">Choose supplier, linked products, and quantities</p>
      <section class="relative mt-5 rounded-lg border bg-card px-7 py-6 pb-24">
        <div class="flex items-center gap-3">
          <h2 class="text-xl font-bold">{{ staffStr(row, 'reference', id) }}</h2>
          <span class="inline-flex h-7 w-17.5 items-center justify-center rounded-full bg-soft text-xs font-bold text-primary">DRAFT</span>
        </div>
        <p class="mt-3 text-sm text-muted-foreground">
          {{ row.updatedAt || row.createdAt ? `Last saved ${staffDateTime(row.updatedAt ?? row.createdAt)}` : 'Draft · not sent yet' }}
        </p>
        <p class="mt-6 text-xs font-bold">SUPPLIER — SELECT BEFORE ADDING PRODUCTS</p>
        <div class="mt-2 flex h-12 items-center justify-between rounded-md border bg-card px-5 text-sm">
          {{ staffStr(row, 'supplierName', staffStr(row, 'supplier')) }}
          <span class="text-lg text-muted-foreground">⌄</span>
        </div>
        <div class="mt-6 flex h-10.5 items-center rounded-md border bg-page px-5 text-xs font-bold text-muted-foreground">
          <span class="w-90">LINKED PRODUCT</span>
          <span class="w-30">CURRENT STOCK</span>
          <span class="w-32.5">ORDERED QTY</span>
          <span>LINE COMMENT · VISIBLE TO EMPLOYEE+</span>
        </div>
        <template v-for="(line, index) in draftLines" :key="line.productId">
          <div class="mt-4 flex items-center px-5">
            <div class="w-90">
              <StaffProductIdentity
                :name="productMeta(line.productId).name"
                :brand="productMeta(line.productId).brand"
                :image-url="productMeta(line.productId).imageUrl"
                :hint="productMeta(line.productId).sku ? `SKU ${productMeta(line.productId).sku}` : ''"
              />
            </div>
            <p class="w-30 text-center text-sm font-bold">{{ productMeta(line.productId).stock }}</p>
            <Input v-model.number="line.orderedQuantity" type="number" min="1" class="h-11 w-32.5 text-center font-bold" />
            <Input
              v-model="line.comment"
              class="ml-2 h-11 w-75 text-xs"
              :disabled="session.me?.role === 'EMPLOYEE'"
              :placeholder="session.me?.role === 'EMPLOYEE' ? 'Visible to Employee+' : 'Optional · Manager+ may edit'"
            />
            <button class="ml-auto text-sm font-bold text-destructive" type="button" @click="draftLines.splice(index, 1)">
              Remove
            </button>
          </div>
          <div v-if="index < draftLines.length - 1" class="mx-5 mt-4 h-px bg-border" />
        </template>
        <div class="mt-6 flex items-center gap-4 px-5">
          <Button
            class="h-10.5 rounded-md border-primary bg-card font-medium text-primary"
            variant="outline"
            type="button"
            @click="addOpen = true"
          >
            + Add linked product
          </Button>
          <span class="text-xs text-muted-foreground">
            Only products supplied by {{ staffStr(row, 'supplierName', staffStr(row, 'supplier')) }} are available.
          </span>
        </div>
        <p class="mx-5 mt-8 flex h-13 items-center rounded-md border bg-page px-5 text-xs font-bold">
          {{ draftLines.length }} product lines · {{ draftUnits }} units ordered
        </p>
        <div class="absolute inset-x-7 bottom-6 flex items-center justify-between">
          <Button variant="outline" class="h-10.5 w-31.5 border-destructive font-medium text-destructive" type="button" @click="confirmDelete = true">
            Delete draft
          </Button>
          <div class="flex gap-4">
            <Button variant="outline" class="h-10.5 w-32.5 font-medium" type="button" @click="saveDraft">Save draft</Button>
            <Button class="h-10.5 w-46 font-medium" type="button" :disabled="!draftLines.length" @click="confirmSend = true">
              Send restock
            </Button>
          </div>
        </div>
      </section>
    </template>
    <template v-else>
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-[26px] font-bold">Restock {{ staffStr(row, 'reference', id) }}</h1>
          <p class="mt-2 text-sm text-muted-foreground">
            {{ terminal ? 'Terminal record · quantities and snapshots can no longer be changed' : 'Sent record · record accepted quantities once' }}
          </p>
          <span class="mt-3 inline-flex h-7 items-center gap-2 rounded-full px-3 text-xs font-bold" :class="restockStatusClass(status)">
            <span class="size-2 rounded-full bg-current" />
            {{ status.replace('_', ' ') }}
          </span>
        </div>
        <div class="flex gap-2">
          <Button v-if="status === 'SENT'" class="h-10 font-bold" as-child>
            <RouterLink :to="`/staff/restocks/${id}/decision`">Enter decision</RouterLink>
          </Button>
          <Button variant="outline" class="h-10 w-33.5 font-bold" as-child>
            <RouterLink to="/staff/restocks">← All restocks</RouterLink>
          </Button>
        </div>
      </div>
      <div class="mt-5 grid gap-4 lg:grid-cols-[1fr_--spacing(93.5)]">
        <section class="rounded-lg border bg-card px-6 py-5">
          <h2 class="text-base font-bold">Lifecycle</h2>
          <div class="relative mt-8 flex justify-between px-6">
            <div class="absolute inset-x-16 top-3 h-0.5 bg-muted" />
            <div
              class="absolute left-16 top-3 h-0.5 bg-primary"
              :style="{ width: terminal ? 'calc(100% - 8rem)' : status === 'SENT' ? '50%' : '0' }"
            />
            <div v-for="step in (['DRAFT', 'SENT', 'DECISION'] as const)" :key="step" class="relative z-10 w-45 text-center">
              <span
                class="inline-flex size-4 items-center justify-center rounded-full text-[9px] text-white"
                :class="stepDone(step) ? (step === 'DECISION' && status.includes('PARTIAL') ? 'bg-[#f5c96d]' : 'bg-primary') : 'bg-muted'"
              >
                {{ stepDone(step) ? '✓' : '&nbsp;' }}
              </span>
              <p class="mt-3 text-xs font-bold">{{ step }}</p>
              <p class="mt-1 text-xs text-muted-foreground">
                {{
                  step === 'DRAFT'
                    ? staffDateTime(row.createdAt)
                    : step === 'SENT'
                      ? staffDateTime(row.sentAt ?? row.updatedAt)
                      : terminal
                        ? staffDateTime(row.decidedAt ?? row.updatedAt)
                        : 'Awaiting decision'
                }}
              </p>
            </div>
          </div>
          <div class="mt-6 flex h-8 items-center justify-between rounded bg-page px-4">
            <span class="text-xs text-muted-foreground">{{ terminal ? 'Final decision' : 'Awaiting supplier decision' }}</span>
            <span v-if="terminal" class="text-xs font-bold" :class="restockStatusClass(status).split(' ').at(-1)">
              {{ acceptedTotal }} of {{ orderedTotal }} units accepted
            </span>
          </div>
        </section>
        <section class="rounded-lg border bg-card px-6 py-5">
          <h2 class="text-base font-bold">Supplier snapshot</h2>
          <p class="mt-4 text-xs text-muted-foreground">SUPPLIER AT TIME OF ORDER</p>
          <p class="mt-2 text-lg font-bold">{{ staffStr(row, 'supplierName', staffStr(row, 'supplier')) }}</p>
          <p class="mt-1 text-xs text-muted-foreground">{{ staffStr(row, 'supplierDescription', 'Preserved with this record') }}</p>
          <div class="mt-3 flex justify-between border-t pt-3 text-xs">
            <span class="text-xs text-muted-foreground">REFERENCE</span>
            <span class="font-bold">{{ staffStr(row, 'reference', id) }}</span>
          </div>
          <div class="mt-3 flex justify-between text-xs">
            <span class="text-xs text-muted-foreground">SNAPSHOT</span>
            <span class="font-medium">Preserved with record</span>
          </div>
          <p class="mt-3 text-[10px] text-muted-foreground">Current supplier edits do not alter this name.</p>
        </section>
      </div>
      <section class="mt-4 rounded-lg border bg-card px-6 py-5">
        <h2 class="text-base font-bold">Products received</h2>
        <p class="mt-1 text-xs text-muted-foreground">Accepted quantities are the exact units added to stock.</p>
        <div class="mt-3 flex h-9 items-center rounded bg-sidebar px-4 text-xs font-bold text-muted-foreground">
          <span class="flex-1">PRODUCT SNAPSHOT</span>
          <span class="w-40 text-right">ORDERED</span>
          <span class="w-40 text-right">ACCEPTED</span>
          <span class="w-40 text-right">STOCK INCREASE</span>
        </div>
        <div v-for="(line, index) in displayLines" :key="index" class="flex items-center px-4 py-3">
          <div class="min-w-0 flex-1">
            <StaffProductIdentity
              :name="productMeta(staffStr(line, 'productId', staffStr(line, 'id'))).name"
              :brand="productMeta(staffStr(line, 'productId', staffStr(line, 'id'))).brand"
              :image-url="productMeta(staffStr(line, 'productId', staffStr(line, 'id'))).imageUrl"
              :hint="staffStr(line, 'sku') !== '—' ? `SKU ${staffStr(line, 'sku')}` : ''"
            />
            <p v-if="staffStr(line, 'comment') && staffStr(line, 'comment') !== '—'" class="mt-1 text-[10px] text-muted-foreground">
              Line comment: {{ staffStr(line, 'comment') }}
            </p>
          </div>
          <p class="w-40 text-right text-sm">{{ staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity') }}</p>
          <p
            class="w-40 text-right text-sm font-bold"
            :class="staffNum(line, 'acceptedQuantity') < (staffNum(line, 'orderedQuantity') || staffNum(line, 'quantity')) ? 'text-[#a45d12]' : 'text-primary'"
          >
            {{ terminal ? staffNum(line, 'acceptedQuantity') : '—' }}
          </p>
          <p class="w-40 text-right text-sm font-bold text-primary">
            {{ terminal ? `+${staffNum(line, 'acceptedQuantity')}` : '—' }}
          </p>
        </div>
        <p v-if="!displayLines.length" class="px-4 py-6 text-sm text-muted-foreground">No lines on this restock yet.</p>
      </section>
      <div class="mt-4 grid gap-4 lg:grid-cols-[1fr_--spacing(93.5)]">
        <section class="rounded-lg border bg-card px-6 py-5">
          <h2 class="text-[15px] font-bold">Line comments</h2>
          <p class="mt-2 text-xs text-muted-foreground">
            Visible to Employee+. Manager+ may add them on the draft. History keeps the permitted line comments.
          </p>
          <p v-if="!comments.length" class="mt-3 text-[10px] text-muted-foreground">Read-only on this restock.</p>
          <p v-for="item in comments" :key="item.name" class="mt-2 text-xs">
            <span class="font-bold">{{ item.name }}</span> · {{ item.comment }}
          </p>
        </section>
        <section class="rounded-lg bg-hero-from px-6 py-5 text-white">
          <h2 class="text-[15px] font-bold">Final stock impact</h2>
          <div class="mt-4 flex justify-between text-xs">
            <span class="text-white/70">Ordered units</span>
            <span class="text-sm font-bold">{{ orderedTotal }}</span>
          </div>
          <div class="mt-2 flex justify-between text-xs">
            <span class="text-white/70">Accepted units</span>
            <span class="text-sm font-bold">{{ terminal ? acceptedTotal : '—' }}</span>
          </div>
          <div class="mt-3 h-px bg-white/20" />
          <div class="mt-3 flex items-baseline justify-between">
            <span class="text-xs font-bold">Exact stock increase</span>
            <span class="text-xl font-bold text-[#7ddea0]">{{ terminal ? `+${acceptedTotal} units` : 'Pending' }}</span>
          </div>
        </section>
      </div>
    </template>
    <StaffProductPickerDialog
      v-model:open="addOpen"
      :excluded-ids="draftProductIds"
      :supplier="supplierId === '—' ? undefined : supplierId"
      title="Add linked products"
      :description="`Only products supplied by ${staffStr(row, 'supplierName', staffStr(row, 'supplier'))} are available.`"
      confirm-verb="Add"
      empty-label="No products left to add"
      submit-error-fallback="Unable to add products."
      :hint="addProductHint"
      :submit="addLines"
    />
    <ConfirmActionDialog
      :open="confirmSend"
      title="Send restock"
      current-state="DRAFT"
      resulting-state="SENT"
      :email-will-be-sent="false"
      :stock-will-change="false"
      :irreversible="true"
      @update:open="(value) => { if (!value) confirmSend = false }"
      @confirm="send"
    />
    <ConfirmActionDialog
      :open="confirmDelete"
      title="Delete draft"
      current-state="DRAFT"
      resulting-state="deleted"
      :email-will-be-sent="false"
      :stock-will-change="false"
      :irreversible="true"
      @update:open="(value) => { if (!value) confirmDelete = false }"
      @confirm="removeDraft"
    />
  </StaffLayout>
</template>
