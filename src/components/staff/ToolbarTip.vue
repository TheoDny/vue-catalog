<script setup lang="ts">
/** Tooltip for a TipTap toolbar control: effect name plus shortcut keys in `<kbd>`. */
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

defineProps<{
  label: string
  keys?: string[]
}>()
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <slot />
    </TooltipTrigger>
    <TooltipContent side="bottom" class="gap-2">
      <span>{{ label }}</span>
      <span v-if="keys?.length" class="flex items-center gap-0.5">
        <kbd
          v-for="key in keys"
          :key="key"
          data-slot="kbd"
          class="bg-background/20 pointer-events-none inline-flex h-5 min-w-5 items-center justify-center px-1 font-sans text-[10px] font-medium select-none"
        >
          {{ key }}
        </kbd>
      </span>
    </TooltipContent>
  </Tooltip>
</template>
