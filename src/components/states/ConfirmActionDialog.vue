<script setup lang="ts">
import ConfirmChecklist from '@/components/states/ConfirmChecklist.vue';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

defineProps<{
  open: boolean
  title: string
  currentState: string
  resultingState: string
  emailWillBeSent: boolean
  stockWillChange: boolean
  irreversible: boolean
  erasePermanently?: boolean
  confirmLabel?: string
  cancelLabel?: string
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: []
}>()
</script>

<template>
  <AlertDialog :open="open" @update:open="emit('update:open', $event)">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ title }}</AlertDialogTitle>
        <AlertDialogDescription as-child>
          <ConfirmChecklist
            :current-state="currentState"
            :resulting-state="resultingState"
            :email-will-be-sent="emailWillBeSent"
            :stock-will-change="stockWillChange"
            :irreversible="irreversible"
            :erase-permanently="erasePermanently"
          />
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ cancelLabel ?? 'Cancel' }}</AlertDialogCancel>
        <!-- Capture so confirm runs before the dialog closes and the parent clears its action. -->
        <AlertDialogAction @click.capture="emit('confirm')">{{ confirmLabel ?? 'Confirm' }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
