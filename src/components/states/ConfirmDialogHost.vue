<script setup lang="ts">
import ConfirmDialog from '@/components/states/ConfirmDialog.vue'
import { confirmDialog, dismissConfirm, settleConfirm } from '@/lib/confirm'

function onOpenChange(open: boolean) {
  if (!open) dismissConfirm()
}
</script>

<template>
  <ConfirmDialog
    :open="confirmDialog.open"
    :title="confirmDialog.title"
    :description="confirmDialog.description"
    :confirm-label="confirmDialog.confirmLabel"
    :cancel-label="confirmDialog.cancelLabel"
    @update:open="onOpenChange"
    @confirm="settleConfirm(true)"
    @cancel="settleConfirm(false)"
  />
</template>
