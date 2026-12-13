<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'

withDefaults(
  defineProps<{
    /** `cards` for catalog grids; `table` for staff lists. */
    variant?: 'cards' | 'table'
  }>(),
  { variant: 'cards' },
)
</script>

<template>
  <div v-if="variant === 'cards'" class="grid grid-cols-2 gap-4 md:grid-cols-4" data-testid="skeleton-cards">
    <div v-for="n in 8" :key="n" class="space-y-3 rounded-xl p-3">
      <Skeleton class="aspect-square w-full rounded-md bg-muted" />
      <Skeleton class="h-3 w-1/3" />
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-1/4" />
    </div>
  </div>
  <div v-else class="space-y-2 rounded-xl border p-4" data-testid="skeleton-table">
    <Skeleton class="h-8 w-full" />
    <Skeleton v-for="n in 6" :key="n" class="h-10 w-full" />
  </div>
</template>
