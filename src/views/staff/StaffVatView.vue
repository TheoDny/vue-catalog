<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { getStaffVatRates, staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const query = useQuery({ queryKey: ['vat-rates'], queryFn: getStaffVatRates })
</script>

<template>
  <StaffResourceView title="VAT rates" :loading="query.isPending">
    <ul class="space-y-2">
      <li v-for="(item, index) in query.data?.items ?? []" :key="index" class="rounded-md border p-3">
        {{ JSON.stringify(item) }}
      </li>
    </ul>
    <p v-if="session.me?.role !== 'ADMIN'" class="mt-4 text-sm text-muted-foreground">VAT CRUD is Admin only. Employee+ can still read rates on the product form.</p>
    <Button
      v-else
      class="mt-4"
      type="button"
      @click="staffMutate('/staff/vat-rates', 'POST', { name: 'Standard', rate: 20 }).then(() => toastSuccess('saved'))"
    >
      Add rate
    </Button>
  </StaffResourceView>
</template>
