<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <div class="rounded-xl border bg-card px-6 py-10 text-center" data-testid="empty-state">
    <h2 class="text-xl font-semibold text-foreground">{{ title }}</h2>
    <p class="mt-2 text-sm text-muted-foreground">{{ description }}</p>
    <div class="mt-5 flex justify-center">
      <slot name="action" />
    </div>
  </div>
</template>
