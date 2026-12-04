<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getStaffSuppliers, staffMutate } from '@/api/staff'
import StaffResourceView from '@/views/staff/_shared/StaffResourceView.vue'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { staffRows, staffStr } from '@/lib/staff/_shared/staffRecord'
import { toastFailure, toastSuccess } from '@/lib/toasts'

const router = useRouter()
const NONE = 'none' as const
const suppliers = useReactiveQuery({ queryKey: ['staff-suppliers'], queryFn: () => getStaffSuppliers() })
const supplierId = ref<string>(NONE)

async function createDraft(): Promise<void> {
  if (supplierId.value === NONE) return
  try {
    const created = await staffMutate<{ id: string }>('/staff/restocks', 'POST', { supplierId: supplierId.value })
    toastSuccess('restock-created')
    await router.push(`/staff/restocks/${created.id}`)
  } catch (cause) {
    toastFailure(cause, 'Unable to create restock.')
  }
}
</script>

<template>
  <StaffResourceView title="Create restock" subtitle="Start a DRAFT restock from a linked supplier. Quantities are edited on the detail page.">
    <section class="max-w-xl rounded-lg border bg-card p-6">
      <h2 class="text-lg font-bold">New supplier request</h2>
      <p class="mt-2 text-sm text-muted-foreground">
        The draft stays editable until you send it. The supplier snapshot is frozen at send time.
      </p>
      <Select v-model="supplierId">
        <SelectTrigger class="mt-4 h-10 w-full rounded-md">
          <SelectValue placeholder="Select a supplier" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem :value="NONE">Select a supplier</SelectItem>
            <SelectItem v-for="item in staffRows(suppliers.data?.items)" :key="staffStr(item, 'id')" :value="staffStr(item, 'id')">
              {{ staffStr(item, 'name') }}
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button class="mt-6 h-10 font-bold" type="button" :disabled="supplierId === NONE" @click="createDraft">+ Create restock</Button>
    </section>
  </StaffResourceView>
</template>
