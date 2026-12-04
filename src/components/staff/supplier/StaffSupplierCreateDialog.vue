<script setup lang="ts">
import { ApiError } from '@/api/errors'
import { staffMutate } from '@/api/staff'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { supplierCreateValid } from '@/lib/staff/supplier/staffSuppliers'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { ref, watch } from 'vue'

/** Create supplier (`POST /staff/suppliers`). Resets when opened. */
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ saved: [] }>()

const name = ref('')
const description = ref('')
const error = ref<string | null>(null)

watch(open, (isOpen) => {
  if (!isOpen) return
  error.value = null
  name.value = ''
  description.value = ''
})

async function create(): Promise<void> {
  error.value = null
  if (!supplierCreateValid(name.value, description.value)) {
    error.value = 'Name is required and unique. Description must be 1–2000 characters.'
    return
  }
  try {
    await staffMutate('/staff/suppliers', 'POST', { name: name.value.trim(), description: description.value.trim() })
    toastSuccess('supplier-created')
    open.value = false
    emit('saved')
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to create supplier.'
    toastFailure(cause, error.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">Create supplier</DialogTitle>
        <DialogDescription>Name is unique. Description is required (1–2000 characters). There is no delete or inactive toggle.</DialogDescription>
      </DialogHeader>
      <form class="grid gap-3" @submit.prevent="create">
        <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
        <div>
          <Label for="supplier-name">Name</Label>
          <Input id="supplier-name" v-model="name" class="mt-1 h-10" maxlength="120" required />
        </div>
        <div>
          <Label for="supplier-description">Description</Label>
          <Textarea id="supplier-description" v-model="description" class="mt-1 min-h-19.5" maxlength="2000" required />
          <p class="mt-1 text-[10px] text-muted-foreground">{{ description.length }} / 2000 characters</p>
        </div>
        <DialogFooter class="mt-2">
          <Button variant="outline" type="button" @click="open = false">Cancel</Button>
          <Button class="font-bold" type="submit">Create supplier</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
