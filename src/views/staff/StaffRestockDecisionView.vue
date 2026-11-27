<script setup lang="ts">
import { useRoute } from 'vue-router'
import { staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { toastSuccess } from '@/lib/toasts'

const route = useRoute()
const id = String(route.params.restockId)

async function decide(accepted: boolean): Promise<void> {
  await staffMutate(`/staff/restocks/${id}/decision`, 'POST', { accepted })
  toastSuccess(accepted ? 'restock-accepted' : 'saved')
}
</script>

<template>
  <StaffResourceView title="Restock decision">
    <p class="text-sm text-muted-foreground">Simulated supplier decision. Accepting updates stock.</p>
    <div class="mt-4 flex gap-3">
      <Button type="button" @click="decide(true)">Accept</Button>
      <Button variant="outline" type="button" @click="decide(false)">Refuse</Button>
    </div>
  </StaffResourceView>
</template>
