<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getStaffHomepage } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['staff-homepage'], queryFn: getStaffHomepage })
</script>

<template>
  <StaffResourceView title="Homepage" :loading="query.isPending">
    <p class="text-sm text-muted-foreground">Manager homepage: carousel (max 8) and Our selections (max 8).</p>
    <pre class="mt-4 overflow-auto rounded-lg bg-card p-4 text-sm">{{ JSON.stringify(query.data, null, 2) }}</pre>
    <slot />
  </StaffResourceView>
</template>
