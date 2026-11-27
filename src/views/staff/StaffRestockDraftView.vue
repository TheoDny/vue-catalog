<script setup lang="ts">
import { useRouter } from 'vue-router'
import { staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'

const router = useRouter()

async function createDraft(): Promise<void> {
  const created = await staffMutate<{ id: string }>('/staff/restocks', 'POST', {})
  toastSuccess('saved')
  await router.push(`/staff/restocks/${created.id}`)
}
</script>

<template>
  <StaffResourceView title="Restock draft">
    <p class="text-sm text-muted-foreground">Create a DRAFT restock from a linked supplier. Quantities are edited on the detail page.</p>
    <Button class="mt-4" type="button" @click="createDraft">Create draft</Button>
  </StaffResourceView>
</template>
