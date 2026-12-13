<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <section data-testid="mobile-overlay-body">
    <h2 class="text-lg font-semibold">{{ title }}</h2>
    <p v-if="description" class="mt-1 text-sm text-muted-foreground">{{ description }}</p>
    <div class="mt-4">
      <slot />
    </div>
  </section>
</template>
