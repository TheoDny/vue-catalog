<script setup lang="ts">
export interface StaffKpiItem {
  label: string
  value: string | number
  hint?: string
  dotClass: string
  bgClass?: string
  /** When set, the tile is a button and this runs on click (typically toggles a list filter). */
  onClick?: () => void
  /** True when the matching filter is currently applied. */
  active?: boolean
}

defineProps<{
  items: StaffKpiItem[]
}>()

function tileClass(item: StaffKpiItem): string[] {
  return [
    'flex items-start gap-3 rounded-md border p-4 text-left',
    item.bgClass ?? 'bg-card',
    item.onClick ? 'cursor-pointer transition-colors hover:border-foreground/25' : '',
    item.active ? 'ring-2 ring-primary/35' : '',
  ]
}
</script>

<template>
  <div class="grid gap-4 md:grid-cols-4">
    <component
      :is="item.onClick ? 'button' : 'article'"
      v-for="item in items"
      :key="item.label"
      v-bind="item.onClick ? { type: 'button', 'aria-pressed': Boolean(item.active) } : {}"
      :class="tileClass(item)"
      @click="item.onClick"
    >
      <span class="size-5 rounded-full" :class="item.dotClass" />
      <div>
        <p class="text-xs font-bold tracking-wide text-muted-foreground">{{ item.label }}</p>
        <p class="mt-2 text-2xl font-bold">
          {{ item.value }}
          <span v-if="item.hint" class="text-[10px] font-normal text-muted-foreground">{{ item.hint }}</span>
        </p>
      </div>
    </component>
  </div>
</template>
