<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getStaffHomepage, staffMutate } from '@/api/staff'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'

const query = useQuery({ queryKey: ['staff-homepage'], queryFn: getStaffHomepage })
</script>

<template>
  <StaffResourceView title="Homepage" :loading="query.isPending">
    <p class="text-sm text-muted-foreground">Manager homepage: carousel (max 8) and Our selections (max 8).</p>
    <section class="mt-6">
      <h2 class="font-semibold">Carousel</h2>
      <p class="text-sm text-muted-foreground">At most eight ordered images, each linking to an internal route.</p>
      <Button class="mt-2" type="button" @click="staffMutate('/staff/homepage/carousel', 'POST', {}).then(() => toastSuccess('saved'))">
        Add slide
      </Button>
    </section>
    <pre class="mt-4 overflow-auto rounded-lg bg-card p-4 text-sm">{{ JSON.stringify(query.data, null, 2) }}</pre>
    <slot />
  </StaffResourceView>
</template>
