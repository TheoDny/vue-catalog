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
import { staffNum, staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import { vatPercentage } from '@/lib/staff/vat/staffVat'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { ref, watch } from 'vue'

/** Edit VAT percentage (`PATCH`). Only unused rates; seeds from `row` when opened. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  row: StaffRow | null
}>()
const emit = defineEmits<{ saved: [] }>()

const percentage = ref(20)
const error = ref<string | null>(null)

watch(
  () => [open.value, props.row] as const,
  ([isOpen, row]) => {
    if (!isOpen || !row) return
    error.value = null
    percentage.value = vatPercentage(row)
  },
)

async function editPercentage(): Promise<void> {
  const row = props.row
  if (!row) return
  error.value = null
  try {
    await staffMutate(`/staff/vat-rates/${staffStr(row, 'id')}`, 'PATCH', {
      percentage: percentage.value,
      version: staffNum(row, 'version') || 1,
    })
    toastSuccess('vat-updated')
    open.value = false
    emit('saved')
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to change VAT percentage.'
    toastFailure(cause, error.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">Edit percentage</DialogTitle>
        <DialogDescription>Only unused rates can change percentage.</DialogDescription>
      </DialogHeader>
      <form class="grid gap-3" @submit.prevent="editPercentage">
        <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
        <div>
          <Label for="vat-edit-percent">Percentage</Label>
          <Input id="vat-edit-percent" v-model.number="percentage" class="mt-1 h-10" type="number" min="0" max="100" step="0.01" required />
        </div>
        <DialogFooter class="mt-2">
          <Button variant="outline" type="button" @click="open = false">Cancel</Button>
          <Button class="font-bold" type="submit">Save percentage</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
