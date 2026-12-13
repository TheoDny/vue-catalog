<script setup lang="ts">
import MobileOverlayBody from '@/components/states/MobileOverlayBody.vue'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    side?: 'top' | 'right' | 'bottom' | 'left'
  }>(),
  { side: 'bottom' },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <Sheet :open="open" @update:open="emit('update:open', $event)">
    <SheetContent :side="side" class="overflow-y-auto">
      <SheetHeader class="sr-only">
        <SheetTitle>{{ title }}</SheetTitle>
        <SheetDescription>{{ description ?? title }}</SheetDescription>
      </SheetHeader>
      <div class="px-4 pb-6">
        <MobileOverlayBody :title="title" :description="description">
          <slot />
        </MobileOverlayBody>
      </div>
    </SheetContent>
  </Sheet>
</template>
