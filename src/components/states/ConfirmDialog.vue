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
} from '@/components/ui/alert-dialog';
import { DEFAULT_CANCEL_LABEL, DEFAULT_CONFIRM_LABEL, DEFAULT_CONFIRM_TITLE } from '@/lib/confirm';
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    description?: string
    confirmLabel?: string
    cancelLabel?: string
  }>(),
  {
    title: DEFAULT_CONFIRM_TITLE,
    confirmLabel: DEFAULT_CONFIRM_LABEL,
    cancelLabel: DEFAULT_CANCEL_LABEL,
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: []
  cancel: []
}>()

const titleText = computed(() => {
  const trimmed = props.title?.trim()
  return trimmed ? trimmed : DEFAULT_CONFIRM_TITLE
})

const descriptionText = computed(() => {
  const trimmed = props.description?.trim()
  return trimmed ? trimmed : undefined
})
</script>

<template>
  <AlertDialog :open="open" @update:open="emit('update:open', $event)">
    <AlertDialogContent
      data-testid="confirm-dialog"
      :aria-describedby="descriptionText ? undefined : 'undefined'"
    >
      <AlertDialogHeader>
        <AlertDialogTitle>{{ titleText }}</AlertDialogTitle>
        <AlertDialogDescription v-if="descriptionText">
          {{ descriptionText }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel @click.capture="emit('cancel')">
          {{ cancelLabel || DEFAULT_CANCEL_LABEL }}
        </AlertDialogCancel>
        <AlertDialogAction @click.capture="emit('confirm')">
          {{ confirmLabel || DEFAULT_CONFIRM_LABEL }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
