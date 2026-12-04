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
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { ref, watch } from 'vue'

/** Create VAT rate (`POST /staff/vat-rates`). Resets when opened. */
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ saved: [] }>()

const name = ref('')
const percentage = ref(20)
const error = ref<string | null>(null)

watch(open, (isOpen) => {
  if (!isOpen) return
  error.value = null
  name.value = ''
  percentage.value = 20
})

async function create(): Promise<void> {
  error.value = null
  try {
    await staffMutate('/staff/vat-rates', 'POST', { name: name.value.trim(), percentage: percentage.value })
    toastSuccess('vat-created')
    open.value = false
    emit('saved')
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to create VAT rate.'
    toastFailure(cause, error.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">Create VAT rate</DialogTitle>
        <DialogDescription>Name is unique. Percentage is locked once a product or order line uses the rate.</DialogDescription>
      </DialogHeader>
      <form class="grid gap-3" @submit.prevent="create">
        <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
        <div>
          <Label for="vat-name">Name</Label>
          <Input id="vat-name" v-model="name" class="mt-1 h-10" maxlength="40" required placeholder="Standard" />
        </div>
        <div>
          <Label for="vat-percent">Percentage</Label>
          <Input id="vat-percent" v-model.number="percentage" class="mt-1 h-10" type="number" min="0" max="100" step="0.01" required />
        </div>
        <DialogFooter class="mt-2">
          <Button variant="outline" type="button" @click="open = false">Cancel</Button>
          <Button class="font-bold" type="submit">Create rate</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
