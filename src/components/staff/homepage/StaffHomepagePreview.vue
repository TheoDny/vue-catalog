<script setup lang="ts">
/** Scaled storefront Home preview; carousel, category, and cart controls are inert. */
import type { HomePayload } from '@/api/storefront'
import HomePage from '@/components/storefront/HomePage.vue'
import { Button } from '@/components/ui/button'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import {
  homepagePreviewFrameWidth,
  homepagePreviewScale,
  type HomepagePreviewViewport,
} from '@/lib/storefront/homepagePreview'
import { useResizeObserver } from '@vueuse/core'
import { computed, onMounted, ref, watch } from 'vue'

defineProps<{
  home: HomePayload
  saving: boolean
}>()

const emit = defineEmits<{
  save: []
}>()

const previewViewport = ref<HomepagePreviewViewport>('desktop')
const previewFrame = ref<HTMLElement | null>(null)
const previewScale = ref(1)
const previewLayoutWidth = computed(() => homepagePreviewFrameWidth(previewViewport.value))

function updatePreviewScale(): void {
  previewScale.value = homepagePreviewScale(
    previewFrame.value?.clientWidth ?? 0,
    homepagePreviewFrameWidth(previewViewport.value),
  )
}

onMounted(updatePreviewScale)
useResizeObserver(previewFrame, updatePreviewScale)
watch(previewViewport, updatePreviewScale)
</script>

<template>
  <section class="min-w-0 rounded-xl border bg-card p-4 lg:col-span-3">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold">Homepage preview</h2>
        <p class="mt-1 text-[10px] text-muted-foreground">
          Same Home as the storefront. Carousel, category, and Add to cart buttons have no effect here.
        </p>
      </div>
      <div class="flex items-center gap-1 rounded-full border bg-soft p-1">
        <Button
          class="h-7 rounded-full px-3 text-[10px] font-bold"
          :variant="previewViewport === 'desktop' ? 'default' : 'ghost'"
          type="button"
          @click="previewViewport = 'desktop'"
        >
          Desktop
        </Button>
        <Button
          class="h-7 rounded-full px-3 text-[10px] font-bold"
          :variant="previewViewport === 'mobile' ? 'default' : 'ghost'"
          type="button"
          @click="previewViewport = 'mobile'"
        >
          Mobile
        </Button>
      </div>
    </div>

    <div
      ref="previewFrame"
      class="mt-3 w-full min-w-0 max-h-[min(72vh,880px)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-md border bg-page"
      tabindex="0"
      aria-label="Homepage preview"
    >
      <div
        class="pointer-events-none"
        inert
        :style="{ width: `${previewLayoutWidth}px`, zoom: previewScale }"
      >
        <StorefrontLayout :desktop="previewViewport === 'desktop'" preview>
          <div
            class="mx-auto max-w-328 py-6"
            :class="previewViewport === 'desktop' ? 'px-16' : 'px-4'"
          >
            <HomePage :home="home" preview :preview-viewport="previewViewport" />
          </div>
        </StorefrontLayout>
      </div>
    </div>

    <div class="mt-3 flex justify-end">
      <Button class="h-8 px-4 text-xs font-bold" type="button" :disabled="saving" @click="emit('save')">
        Save homepage
      </Button>
    </div>
  </section>
</template>
