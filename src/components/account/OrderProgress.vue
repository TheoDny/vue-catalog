<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ status: string }>()

const steps = ['PLACED', 'PREPARING', 'SHIPPED', 'DELIVERED'] as const

function activeIndex(status: string): number {
  const value = status.toUpperCase()
  if (value === 'PREORDER' || value === 'CANCELLED') return -1
  return steps.indexOf(value as (typeof steps)[number])
}

const current = computed(() => activeIndex(props.status))
</script>

<template>
  <section class="rounded-2xl border bg-card p-6 shadow-sm">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-bold">{{ status.toUpperCase() === 'PREORDER' ? 'Pending payment' : 'Order and delivery progress' }}</h2>
      <p class="text-[10px] text-muted-foreground">Internal simulated delivery</p>
    </div>
    <p v-if="status.toUpperCase() === 'PREORDER'" class="mt-4 text-sm">Pay to confirm this PREORDER. Stock stays reserved until the timer expires.</p>
    <template v-else-if="status.toUpperCase() !== 'CANCELLED'">
      <div class="relative mt-8 px-8">
        <div class="absolute inset-x-8 top-1/2 h-1 -translate-y-1/2 bg-muted" />
        <div
          class="absolute left-8 top-1/2 h-1 -translate-y-1/2 bg-primary"
          :style="{ width: `${Math.max(current, 0) * 33}%` }"
        />
        <div class="relative flex justify-between">
          <span
            v-for="(step, i) in steps"
            :key="step"
            class="size-4 rounded-full"
            :class="i <= current ? 'bg-primary' : 'bg-muted'"
          />
        </div>
      </div>
      <div class="mt-3 flex justify-between px-4 text-center">
        <div v-for="(step, i) in steps" :key="step" class="w-32">
          <p class="text-xs font-bold" :class="i === current ? 'text-primary' : i > current ? 'text-muted-foreground' : ''">
            {{ step }}
          </p>
        </div>
      </div>
      <p class="mt-2 text-right text-[10px] text-muted-foreground">Sale-order and delivery statuses always move together.</p>
    </template>
  </section>
</template>
