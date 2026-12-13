<script setup lang="ts">
import { createAddress, patchAddress, type Address } from '@/api/account'
import { ApiError } from '@/api/errors'
import AddressFormFields from '@/components/account/AddressFormFields.vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toastSuccess } from '@/lib/toasts'
import { reactive, ref, watch } from 'vue'

function emptyForm() {
  return {
    fullName: '',
    line1: '',
    line2: '',
    city: '',
    postalCode: '',
    country: 'FR',
  }
}

/** Create or edit a delivery address. Seeds from `editing` when opened. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  editing: Address | null
  makeDefaultInit?: boolean
}>()
const emit = defineEmits<{ saved: [] }>()

const form = reactive(emptyForm())
const makeDefault = ref(false)
const error = ref<string | null>(null)

watch(
  () => [open.value, props.editing, props.makeDefaultInit] as const,
  ([isOpen, editing, makeDefaultInit]) => {
    if (!isOpen) return
    error.value = null
    if (editing) {
      Object.assign(form, {
        fullName: editing.fullName,
        line1: editing.line1,
        line2: editing.line2 ?? '',
        city: editing.city,
        postalCode: editing.postalCode,
        country: 'FR',
      })
      return
    }
    Object.assign(form, emptyForm())
    makeDefault.value = !!makeDefaultInit
  },
)

async function save(): Promise<void> {
  error.value = null
  try {
    if (props.editing) {
      await patchAddress(props.editing.id, { ...form, country: 'FR', version: props.editing.version })
    } else {
      await createAddress({ ...form, country: 'FR', defaultAddress: makeDefault.value })
    }
    toastSuccess('saved')
    open.value = false
    emit('saved')
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to save this address.'
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-180 p-8">
      <DialogHeader>
        <DialogTitle class="text-2xl">{{ editing ? 'Edit delivery address' : 'Add delivery address' }}</DialogTitle>
      </DialogHeader>
      <p class="text-sm text-muted-foreground">Previous orders keep their original delivery snapshot.</p>
      <p v-if="error" class="mt-3 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">{{ error }}</p>
      <form class="mt-4 space-y-4" @submit.prevent="save">
        <AddressFormFields v-model="form" />
        <label v-if="!editing" class="flex items-center gap-3 text-sm">
          <input v-model="makeDefault" type="checkbox" />
          Use as my default address
        </label>
        <div class="flex justify-end gap-3 border-t pt-6">
          <Button variant="outline" class="h-12 w-28 font-bold" type="button" @click="open = false">Cancel</Button>
          <Button class="h-12 w-32 font-bold" type="submit">Save address</Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
</template>
