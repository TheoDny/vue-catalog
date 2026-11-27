<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getStaffCategories } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['staff-categories'], queryFn: getStaffCategories })
</script>

<template>
  <StaffResourceView title="Categories" :loading="query.isPending">
    <ul class="space-y-2">
      <li v-for="(item, index) in query.data?.items ?? []" :key="index">
        {{ JSON.stringify(item) }}
      </li>
    </ul>
  </StaffResourceView>
</template>
