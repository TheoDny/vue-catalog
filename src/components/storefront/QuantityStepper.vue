<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    disabled?: boolean
    size?: 'product' | 'cart'
  }>(),
  { min: 1, size: 'cart' },
)
const quantity = defineModel<number>({ required: true })

function bump(delta: number): void {
  if (props.disabled) return
  const next = quantity.value + delta
  const floor = props.min ?? 0
  if (next < floor) return
  if (props.max != null && next > props.max) return
  quantity.value = next
}
</script>

<template>
  <div
    class="flex items-center rounded-md border bg-card"
    :class="size === 'product' ? 'h-12 w-35.5' : 'h-10.5 w-35.5'"
  >
    <button class="flex-1 text-lg font-bold" type="button" :disabled="disabled" @click="bump(-1)">−</button>
    <span class="flex h-8 flex-1 items-center justify-center border-x text-sm font-bold">{{ quantity }}</span>
    <button class="flex-1 text-lg font-bold" type="button" :disabled="disabled" @click="bump(1)">+</button>
  </div>
</template>
