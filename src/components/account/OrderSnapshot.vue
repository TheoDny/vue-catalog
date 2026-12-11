<script setup lang="ts">
import { computed } from 'vue'
import ItemsAndTotals from '@/components/checkout/ItemsAndTotals.vue'
import OrderProgress from '@/components/account/OrderProgress.vue'
import { pendingContact, shopperDeliveryStatus } from '@/lib/checkout/pendingContact'
import { staffList, staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { staffProductBrand, staffProductThumbUrl } from '@/lib/staff/product/staffProductIdentity'

const props = defineProps<{ row: StaffRow }>()

const lines = computed(() => {
  const nested = staffList(props.row, 'lines').length ? staffList(props.row, 'lines') : staffList(props.row, 'items')
  return nested.map((line) => ({
    name: staffStr(line, 'name', staffStr(line, 'productName')),
    brand: staffProductBrand(line),
    quantity: staffNum(line, 'quantity') || 1,
    imageUrl: staffProductThumbUrl(line) ?? '',
    lineTtc: staffNum(line, 'lineTtc') || staffNum(line, 'lineTotalTtc'),
    unitTtc: staffNum(line, 'unitTtc') || staffNum(line, 'unitPriceTtc') || staffNum(line, 'priceTtc'),
    vatPercentage: staffNum(line, 'vatPercentage'),
  }))
})

const contact = computed(() => pendingContact(props.row))
const deliveryStatus = computed(() => shopperDeliveryStatus(props.row))
const motive = computed(() => {
  const value = staffStr(props.row, 'cancellationMotive', '')
  return value === '—' || !value ? '' : value
})
</script>

<template>
  <div class="space-y-4">
    <OrderProgress :status="staffStr(row, 'status')" />
    <div class="grid gap-4 lg:grid-cols-[1fr_--spacing(96)]">
      <section class="rounded-2xl border bg-card p-6 shadow-sm">
        <ItemsAndTotals
          :lines="lines"
          :total-ttc="staffNum(row, 'totalTtc')"
          :total-ht="staffNum(row, 'totalHt')"
          :total-vat="staffNum(row, 'totalVat')"
          :delivery-fee="staffNum(row, 'deliveryFee')"
          delivery-service-label="Delivery"
        />
      </section>
      <div class="flex flex-col gap-4">
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <h2 class="text-lg font-bold">Delivery address &amp; Contact</h2>
          <p class="mt-4 text-xs font-bold">{{ contact.fullName }}</p>
          <p class="mt-1 text-xs text-muted-foreground">{{ contact.line1 }}</p>
          <p v-if="contact.line2 && contact.line2 !== '—'" class="text-xs text-muted-foreground">{{ contact.line2 }}</p>
          <p class="text-xs text-muted-foreground">{{ contact.postalCode }} {{ contact.city }}, {{ contact.country }}</p>
          <p class="mt-3 text-xs">{{ contact.email }}</p>
          <p class="mt-3 rounded bg-page px-3 py-2 text-[10px] text-muted-foreground">Saved as ordered · Later address edits do not apply</p>
        </section>
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <h2 class="text-lg font-bold">Delivery details</h2>
          <div class="mt-4 flex gap-4">
            <p class="w-28 text-[10px] font-bold uppercase text-muted-foreground">Service</p>
            <p class="text-xs font-bold">{{ staffStr(row, 'deliveryServiceLabel', 'Internal simulated delivery') }}</p>
          </div>
          <div class="mt-3 flex gap-4">
            <p class="w-28 text-[10px] font-bold uppercase text-muted-foreground">Latest event</p>
            <p class="text-xs font-bold">{{ deliveryStatus }}</p>
          </div>
          <p v-if="motive" class="mt-3 text-xs">{{ motive }}</p>
        </section>
      </div>
    </div>
  </div>
</template>
