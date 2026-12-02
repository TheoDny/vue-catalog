<script setup lang="ts">
import { staffInitials } from '@/lib/staff/profile/staffProfile';
import { computed } from 'vue';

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
    class="inline-flex items-center justify-center rounded-full bg-muted text-xs font-bold"
  >
    {{ initials }}
  </span>
</template>
