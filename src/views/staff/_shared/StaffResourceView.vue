<script setup lang="ts">
import StaffLayout from '@/layouts/StaffLayout.vue'
import { PageSkeleton } from '@/components/states'

defineProps<{
  title: string
  subtitle?: string
  loading?: boolean
}>()
</script>

<template>
  <StaffLayout>
    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold">{{ title }}</h1>
        <p v-if="subtitle" class="mt-2 text-sm text-muted-foreground">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </div>
    <PageSkeleton v-if="loading" class="mt-6" variant="table" />
    <div v-else class="mt-6">
      <slot />
    </div>
  </StaffLayout>
</template>
