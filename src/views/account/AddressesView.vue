<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { ref } from 'vue'
import { createAddress, getAddresses } from '@/api/account'
import { EmptyState, emptyCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { toastSuccess } from '@/lib/toasts'

const addresses = useQuery({ queryKey: ['addresses'], queryFn: getAddresses })
const open = ref(false)
const form = ref({ fullName: '', line1: '', line2: '', city: '', postalCode: '', country: 'FR' })

async function save(): Promise<void> {
  await createAddress({ ...form.value, country: 'FR' })
  toastSuccess('saved')
  open.value = false
  await addresses.refetch()
}
</script>

<template>
  <AccountLayout>
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Addresses</h1>
      <Button type="button" @click="open = true">Add address</Button>
    </div>
    <EmptyState
      v-if="!addresses.data?.items.length"
      :title="emptyCopy.addresses.title"
      :description="emptyCopy.addresses.description"
    />
    <ul v-else class="mt-6 space-y-3">
      <li v-for="item in addresses.data.items" :key="item.id" class="rounded-lg border bg-card p-4">
        <p class="font-medium">{{ item.fullName }}</p>
        <p class="text-sm text-muted-foreground">{{ item.line1 }}, {{ item.postalCode }} {{ item.city }}</p>
      </li>
    </ul>
    <Dialog v-model:open="open">
      <DialogContent>
        <DialogHeader><DialogTitle>Address</DialogTitle></DialogHeader>
        <form class="space-y-2" @submit.prevent="save">
          <Label>Full name</Label><Input v-model="form.fullName" />
          <Label>Line 1</Label><Input v-model="form.line1" />
          <Label>City</Label><Input v-model="form.city" />
          <Label>Postal code</Label><Input v-model="form.postalCode" />
          <p class="text-sm text-muted-foreground">Country FR</p>
          <Button type="submit">Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  </AccountLayout>
</template>
