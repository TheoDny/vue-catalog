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
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { ref, watch } from 'vue'

/** Rename VAT rate (`PATCH` name). Seeds from `row` when opened. */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  row: StaffRow | null
}>()
const emit = defineEmits<{ saved: [] }>()

const name = ref('')
const error = ref<string | null>(null)

watch(
  () => [open.value, props.row] as const,
  ([isOpen, row]) => {
    if (!isOpen || !row) return
    error.value = null
    name.value = staffStr(row, 'name', '')
  },
)

async function rename(): Promise<void> {
  const row = props.row
  if (!row) return
  error.value = null
  try {
    await staffMutate(`/staff/vat-rates/${staffStr(row, 'id')}`, 'PATCH', {
      name: name.value.trim(),
      version: staffNum(row, 'version') || 1,
    })
    toastSuccess('vat-updated')
    open.value = false
    emit('saved')
  } catch (cause) {
    error.value = cause instanceof ApiError ? cause.message : 'Unable to rename VAT rate.'
    toastFailure(cause, error.value)
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle class="text-lg font-bold">Rename VAT rate</DialogTitle>
        <DialogDescription>The percentage stays the same. Names must stay unique.</DialogDescription>
      </DialogHeader>
      <form class="grid gap-3" @submit.prevent="rename">
        <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
        <div>
          <Label for="vat-rename">Name</Label>
          <Input id="vat-rename" v-model="name" class="mt-1 h-10" maxlength="40" required />
        </div>
        <DialogFooter class="mt-2">
          <Button variant="outline" type="button" @click="open = false">Cancel</Button>
          <Button class="font-bold" type="submit">Save name</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
