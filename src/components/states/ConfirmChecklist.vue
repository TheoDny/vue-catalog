<script setup lang="ts">
defineProps<{
  currentState: string
  resultingState: string
  emailWillBeSent: boolean
  stockWillChange: boolean
  irreversible: boolean
  erasePermanently?: boolean
}>()
</script>

<template>
  <div class="space-y-2 text-left text-sm text-muted-foreground" data-testid="confirm-checklist">
    <p>Current state: {{ currentState }}</p>
    <p>Resulting state: {{ resultingState }}</p>
    <p>{{ emailWillBeSent ? 'An email will be sent.' : 'No email will be sent.' }}</p>
    <p>{{ stockWillChange ? 'Stock will change.' : 'Stock will not change.' }}</p>
    <p>{{ irreversible ? 'This action is irreversible.' : 'This action can be reversed later.' }}</p>
    <p v-if="erasePermanently" class="font-semibold text-destructive">
      The order will be permanently erased.
    </p>
  </div>
</template>
