<script setup lang="ts">
import { computed } from 'vue'
import {
  cartGrandTotalTtc,
  cartItemsHt,
  cartItemsVat,
  cartLineTotalTtc,
  cartLineUnitTtc,
  SIMULATED_DELIVERY_FEE,
} from '@/lib/cart/cartMoney'

const props = defineProps<{
  lines: {
    productId?: string
    name?: string
    brand?: string | null
    quantity: number
    imageUrl?: string | null
    lineTotalTtc?: number | null
    lineTtc?: number | null
    lineHt?: number | null
    unitPriceTtc?: number | null
    unitTtc?: number | null
    priceTtc?: number | null
    vatPercentage?: number | null
  }[]
  totalTtc?: number | null
  totalHt?: number | null
  totalVat?: number | null
  deliveryFee?: number | null
  deliveryServiceLabel?: string | null
}>()

const mapped = computed(() =>
  props.lines.map((line) => ({
    ...line,
    lineTotalTtc: line.lineTotalTtc ?? line.lineTtc,
    unitPriceTtc: line.unitPriceTtc ?? line.unitTtc,
  })),
)
const total = computed(() => cartGrandTotalTtc({ totalTtc: props.totalTtc, lines: mapped.value }))
const itemsHt = computed(() => cartItemsHt(mapped.value, props.totalHt))
const itemsVat = computed(() => cartItemsVat(mapped.value, props.totalVat))
const delivery = computed(() => Number(props.deliveryFee ?? SIMULATED_DELIVERY_FEE))
</script>

<template>
  <div>
    <h2 class="text-lg font-bold">Items and totals</h2>
    <hr class="mt-3 border-border">
    <ul>
      <li v-for="line in mapped" :key="line.productId ?? line.name" class="mt-4 flex items-center gap-4 border-b pb-4 last:border-0">
        <div class="size-13.5 shrink-0 overflow-hidden rounded bg-muted">
          <img v-if="line.imageUrl" :src="line.imageUrl" alt="" class="h-full w-full object-cover" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold">{{ line.name }}</p>
          <p v-if="line.brand" class="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">{{ line.brand }}</p>
          <p class="mt-1 text-[10px] text-muted-foreground">
            Unit €{{ cartLineUnitTtc(line).toFixed(2) }} TTC · Qty {{ line.quantity }}
            <span v-if="line.vatPercentage != null"> · VAT {{ line.vatPercentage }}%</span>
          </p>
        </div>
        <p class="text-xs font-bold">€{{ cartLineTotalTtc(line).toFixed(2) }} TTC</p>
      </li>
    </ul>
    <div class="ml-auto mt-8 w-80 space-y-3">
      <hr class="border-border">
      <div class="flex justify-between text-xs text-muted-foreground">
        <span>Items HT</span><span class="text-ink">€{{ itemsHt.toFixed(2) }}</span>
      </div>
      <div class="flex justify-between text-xs text-muted-foreground">
        <span>VAT</span><span class="text-ink">€{{ itemsVat.toFixed(2) }}</span>
      </div>
      <div class="flex justify-between text-xs text-muted-foreground">
        <span>{{ deliveryServiceLabel || 'Delivery' }}</span><span class="text-ink">€{{ delivery.toFixed(2) }}</span>
      </div>
      <div class="flex items-baseline justify-between">
        <span class="text-lg font-bold">Total TTC</span>
        <span class="text-xl font-extrabold">€{{ total.toFixed(2) }}</span>
      </div>
    </div>
  </div>
</template>
