<script lang="ts" setup>
import type { ToasterProps } from 'vue-sonner'
import 'vue-sonner/style.css'

import {
  RiCheckboxCircleLine,
  RiInformationLine,
  RiLoader4Line,
  RiCloseCircleLine,
  RiAlertLine,
  RiCloseLine,
} from '@remixicon/vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import { Toaster as Sonner } from 'vue-sonner'

const props = defineProps<ToasterProps>()
const delegatedProps = reactiveOmit(props, 'class', 'toastOptions')
</script>

<template>
  <Sonner
    v-bind="delegatedProps"
    rich-colors
    close-button
    :duration="props.duration ?? 6000"
    :class="cn('toaster group', props.class)"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': '1rem',
      '--success-bg': '#e7f4ee',
      '--success-border': '#b7ddcc',
      '--success-text': 'var(--primary)',
      '--error-bg': '#fdecec',
      '--error-border': '#f5c2c2',
      '--error-text': '#b42318',
      '--gray2': 'var(--popover)',
      '--gray3': 'var(--border)',
      '--gray4': 'var(--border)',
      '--gray5': 'var(--border)',
      '--gray12': 'var(--popover-foreground)',
    }"
    :toast-options="props.toastOptions ?? {
      classes: {
        toast: 'rounded-2xl items-start font-sans shadow-lg',
        title: 'text-sm font-bold',
        description: 'text-xs leading-snug text-current/80',
        closeButton: 'border-current/20',
      },
    }"
  >
    <template #success-icon>
      <RiCheckboxCircleLine class="size-5 shrink-0" />
    </template>
    <template #info-icon>
      <RiInformationLine class="size-5 shrink-0" />
    </template>
    <template #warning-icon>
      <RiAlertLine class="size-5 shrink-0" />
    </template>
    <template #error-icon>
      <RiCloseCircleLine class="size-5 shrink-0" />
    </template>
    <template #loading-icon>
      <div>
        <RiLoader4Line class="size-5 animate-spin" />
      </div>
    </template>
    <template #close-icon>
      <RiCloseLine class="size-4" />
    </template>
  </Sonner>
</template>
