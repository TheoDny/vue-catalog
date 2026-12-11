<script setup lang="ts">
import type { PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import type { ButtonVariants } from '.'
import { computed } from 'vue'
import Button from './Button.vue'
import { Spinner } from '@/components/ui/spinner'

interface Props extends PrimitiveProps {
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  class?: HTMLAttributes['class']
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  as: 'button',
  loading: false,
})

const isDisabled = computed(() => Boolean(props.disabled || props.loading))
</script>

<template>
  <Button
    :as="as"
    :as-child="asChild"
    :variant="variant"
    :size="size"
    :class="props.class"
    :disabled="isDisabled"
    :aria-busy="loading"
  >
    <Spinner v-if="loading" data-icon="inline-start" />
    <slot />
  </Button>
</template>
