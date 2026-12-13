<script setup lang="ts">
/** Animated loader for staff search fields. Mount with `v-if="isSearching"`. */
import { RiLoader4Line } from '@remixicon/vue'
</script>

<template>
  <RiLoader4Line role="status" aria-label="Searching" class="shrink-0 animate-spin" />
</template>
