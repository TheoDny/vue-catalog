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
    <p class="text-sm text-muted-foreground">Manager homepage: carousel (max 8) and Our selections (max 8). Preview must match the shopper Home; controls are inert.</p>
    <div class="mt-4 rounded-xl border p-4" aria-hidden="true">
      <p class="font-semibold">Preview (inert)</p>
      <p class="text-sm text-muted-foreground">Shopper Home layout. Add to cart and carousel clicks are disabled here.</p>
    </div>
    <section class="mt-6">
      <h2 class="font-semibold">Our selections</h2>
      <p class="text-sm text-muted-foreground">Pick up to eight published products. Heading stays even if the list is empty.</p>
      <Button class="mt-2" type="button" @click="staffMutate('/staff/homepage/selections', 'PUT', { productIds: [] }).then(() => toastSuccess('saved'))">
        Save selections
      </Button>
    </section>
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
