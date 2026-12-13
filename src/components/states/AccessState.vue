<script setup lang="ts">
defineProps<{
  kind: 'forbidden' | 'not-found' | 'session-expired' | 'conflict' | 'load-failed'
  title: string
  description: string
  eyebrow?: string
}>()
</script>

<template>
  <section class="mx-auto max-w-lg rounded-xl bg-card px-8 py-16 text-center shadow-sm" data-testid="access-state">
    <p v-if="eyebrow" class="text-sm font-bold uppercase tracking-wide text-destructive">{{ eyebrow }}</p>
    <h1 class="mt-3 text-3xl font-bold text-ink">{{ title }}</h1>
    <p class="mt-3 text-sm text-muted-foreground">{{ description }}</p>
    <div class="mt-6 flex justify-center gap-3">
      <slot name="action" />
    </div>
  </section>
</template>
