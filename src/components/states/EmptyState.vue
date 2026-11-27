<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <div class="rounded-xl border bg-card px-8 py-10 text-center" data-testid="empty-state">
    <span class="mx-auto flex size-20 items-center justify-center rounded-full bg-muted text-2xl text-muted-foreground" aria-hidden="true">+</span>
    <h2 class="mt-5 text-xl font-bold text-foreground">{{ title }}</h2>
    <p class="mt-2 text-sm text-muted-foreground">{{ description }}</p>
    <div class="mt-5 flex justify-center">
      <slot name="action" />
    </div>
  </div>
</template>
