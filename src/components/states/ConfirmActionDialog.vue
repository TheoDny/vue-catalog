<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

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
          <div class="space-y-2 text-left text-sm text-muted-foreground">
            <p>Current state: {{ currentState }}</p>
            <p>Resulting state: {{ resultingState }}</p>
            <p>{{ emailWillBeSent ? 'An email will be sent.' : 'No email will be sent.' }}</p>
            <p>{{ stockWillChange ? 'Stock will change.' : 'Stock will not change.' }}</p>
            <p>{{ irreversible ? 'This action is irreversible.' : 'This action can be reversed later.' }}</p>
            <p v-if="erasePermanently" class="font-semibold text-destructive">
              The order will be permanently erased.
            </p>
          </div>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ cancelLabel ?? 'Not yet' }}</AlertDialogCancel>
        <AlertDialogAction @click="emit('confirm')">{{ confirmLabel ?? 'Confirm' }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
