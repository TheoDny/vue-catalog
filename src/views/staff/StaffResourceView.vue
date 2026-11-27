<script setup lang="ts">
import StaffLayout from '@/layouts/StaffLayout.vue'
import { PageSkeleton } from '@/components/states'

defineProps<{
  title: string
  loading?: boolean
}>()
</script>

<template>
  <StaffLayout>
    <h1 class="text-2xl font-bold">{{ title }}</h1>
    <PageSkeleton v-if="loading" class="mt-6" variant="table" />
    <div v-else class="mt-6">
      <slot />
    </div>
  </StaffLayout>
</template>
