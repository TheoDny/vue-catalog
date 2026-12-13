<script setup lang="ts">
import { createAddress, type Address } from '@/api/account'
import { ApiError } from '@/api/errors'
import AddressFormFields from '@/components/account/AddressFormFields.vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { reactive, ref, watch } from 'vue'

function emptyAddress() {
  return { fullName: '', line1: '', line2: '', city: '', postalCode: '', country: 'FR' }
}

/** Save a new account address from checkout preview and emit the created row. */
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  saved: [address: Address]
}>()

const form = reactive(emptyAddress())
const error = ref<string | null>(null)

watch(open, (isOpen) => {
  if (!isOpen) return
  Object.assign(form, emptyAddress())
  error.value = null
})

async function save(): Promise<void> {
  error.value = null
  try {
    const created = await createAddress({ ...form, country: 'FR' })
    open.value = false
    emit('saved', created)
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to save this address.'
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-180 p-8">
      <DialogHeader>
        <DialogTitle class="text-2xl">Add delivery address</DialogTitle>
      </DialogHeader>
      <p class="text-sm text-muted-foreground">This address is saved to your account and used for this order.</p>
      <p v-if="error" class="mt-3 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">{{ error }}</p>
      <form class="mt-4 space-y-4" @submit.prevent="save">
        <AddressFormFields v-model="form" />
        <div class="flex justify-end gap-3 border-t pt-6">
          <Button variant="outline" class="h-12 w-28 font-bold" type="button" @click="open = false">Cancel</Button>
          <Button class="h-12 w-32 font-bold" type="submit">Save address</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
