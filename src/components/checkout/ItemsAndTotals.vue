<script setup lang="ts">
defineProps<{
  lines: { name: string; quantity: number; lineTotalTtc: number }[]
  totalTtc: number
}>()
</script>

<template>
  <div>
    <ul class="space-y-2">
      <li v-for="line in lines" :key="line.name" class="flex justify-between text-sm">
        <span>{{ line.name }} × {{ line.quantity }}</span>
        <span>{{ line.lineTotalTtc.toFixed(2) }} €</span>
      </li>
    </ul>
    <p class="mt-4 text-right font-semibold">Total {{ totalTtc.toFixed(2) }} €</p>
  </div>
</template>
