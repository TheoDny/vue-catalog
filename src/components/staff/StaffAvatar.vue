<script setup lang="ts">
import { computed } from 'vue'
import { staffInitials } from '@/lib/staffProfile'

const props = defineProps<{
  photoUrl?: string | null
  firstName?: string
  lastName?: string
  sizeClass?: string
}>()

const initials = computed(() => staffInitials(props.firstName ?? '', props.lastName ?? ''))
</script>

<template>
  <img
    v-if="photoUrl"
    :src="photoUrl"
    alt=""
    :class="sizeClass ?? 'size-7'"
    class="rounded-full object-cover"
  />
  <span
    v-else
    :class="sizeClass ?? 'size-7'"
    class="inline-flex items-center justify-center rounded-full bg-muted text-[11px] font-bold"
  >
    {{ initials }}
  </span>
</template>
