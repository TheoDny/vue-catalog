<script setup lang="ts">
defineProps<{
  name: string
  brand?: string
  imageUrl?: string
  hint?: string
}>()
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <div class="size-10 shrink-0 overflow-hidden rounded-md bg-muted">
      <img v-if="imageUrl" :src="imageUrl" alt="" class="size-full object-cover" />
    </div>
    <div class="min-w-0">
      <p class="truncate text-sm font-bold">{{ name }}</p>
      <p v-if="brand" class="truncate text-[10px] uppercase tracking-wide text-muted-foreground">{{ brand }}</p>
      <p v-if="hint" class="truncate text-[10px] text-muted-foreground">{{ hint }}</p>
    </div>
  </div>
</template>
