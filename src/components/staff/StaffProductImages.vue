<script setup lang="ts">
import { Badge } from '@/components/ui/badge';
import {
    PRODUCT_IMAGE_ACCEPT,
    PRODUCT_IMAGE_MAX,
    fileToDraftImage,
    moveItem,
    productImageMeta,
    revokeDraftImageUrl,
    type DraftProductImage,
} from '@/lib/staff/product/staffProductForm';
import { computed, ref } from 'vue';

const images = defineModel<DraftProductImage[]>({ required: true })

const dragFrom = ref<number | null>(null)
const dragOver = ref<number | null>(null)
const addInput = ref<HTMLInputElement | null>(null)
const replaceIndex = ref<number | null>(null)
const replaceInput = ref<HTMLInputElement | null>(null)
const remaining = computed(() => PRODUCT_IMAGE_MAX - images.value.length)

function onDragStart(event: DragEvent, index: number): void {
  const target = event.target
  if (target instanceof HTMLElement && target.closest('button') && !target.closest('[data-drag-handle]')) {
    event.preventDefault()
    return
  }
  dragFrom.value = index
  event.dataTransfer?.setData('text/plain', String(index))
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}

function onDragOver(event: DragEvent, index: number): void {
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  dragOver.value = index
}

function dropAt(to: number): void {
  const from = dragFrom.value
  dragFrom.value = null
  dragOver.value = null
  if (from == null) return
  images.value = moveItem(images.value, from, to)
}

function addFile(file: File | undefined): void {
  if (!file || images.value.length >= PRODUCT_IMAGE_MAX) return
  images.value = [...images.value, fileToDraftImage(file)]
}

function replaceFile(file: File | undefined): void {
  const index = replaceIndex.value
  replaceIndex.value = null
  if (!file || index == null) return
  const current = images.value[index]
  if (current) revokeDraftImageUrl(current)
  const next = [...images.value]
  next[index] = fileToDraftImage(file)
  images.value = next
}

function removeImage(index: number): void {
  const current = images.value[index]
  if (current) revokeDraftImageUrl(current)
  images.value = images.value.filter((_, itemIndex) => itemIndex !== index)
}

function openReplace(index: number): void {
  replaceIndex.value = index
  replaceInput.value?.click()
}

function meta(image: DraftProductImage): string {
  return productImageMeta({
    url: image.url,
    fileName: image.fileName,
    sizeBytes: image.sizeBytes,
    width: image.width,
    height: image.height,
  })
}
</script>

<template>
  <section class="rounded-lg border bg-card p-5">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-bold">Product images</h2>
      <Badge class="h-6 bg-[#d9eee6] px-3 text-[10px] font-bold text-primary" variant="secondary">
        {{ images.length }} OF {{ PRODUCT_IMAGE_MAX }}
      </Badge>
    </div>
    <p class="mt-2 text-xs text-muted-foreground">
      Add 0–3 JPEG, PNG, or WebP images. Drag to reorder; the first image is primary.
    </p>
    <p class="mt-1 text-[10px] text-muted-foreground">
      Use a square or landscape source; images are fitted within 1080 × 1080 without cropping.
    </p>
    <div class="mt-4 grid gap-4 md:grid-cols-3">
      <article
        v-for="(image, index) in images"
        :key="image.key"
        class="rounded-md border p-3"
        :class="dragOver === index ? 'ring-2 ring-primary' : ''"
        draggable="true"
        @dragstart="onDragStart($event, index)"
        @dragover="onDragOver($event, index)"
        @dragleave="dragOver = dragOver === index ? null : dragOver"
        @drop.prevent="dropAt(index)"
        @dragend="dragFrom = null; dragOver = null"
      >
        <Badge v-if="index === 0" class="absolute h-5 px-2 text-[9px] font-bold">PRIMARY</Badge>
        <div class="mt-2 flex h-20 items-center justify-center overflow-hidden rounded bg-[#d9eee6]">
          <img :src="image.url" alt="" class="h-full w-full object-contain" draggable="false" />
        </div>
        <p class="mt-2 truncate text-xs font-bold">{{ image.fileName }}</p>
        <p class="text-[10px] text-muted-foreground">{{ meta(image) }}</p>
        <button class="mt-2 text-[10px] font-bold text-foreground" type="button" @click="openReplace(index)">
          Replace
        </button>
        <div class="mt-2 flex items-center justify-between text-[10px]">
          <button
            class="cursor-grab text-muted-foreground active:cursor-grabbing"
            type="button"
            data-drag-handle
            draggable="true"
            @dragstart="onDragStart($event, index)"
            @dragover="onDragOver($event, index)"
            @drop.prevent="dropAt(index)"
            @dragend="dragFrom = null; dragOver = null"
          >
            ⠿ Drag to reorder
          </button>
          <button class="font-bold text-destructive" type="button" @click="removeImage(index)">Remove</button>
        </div>
      </article>
      <button
        v-if="images.length < PRODUCT_IMAGE_MAX"
        class="flex min-h-44 flex-col items-center justify-center rounded-md border border-dashed p-6 text-center"
        type="button"
        @click="addInput?.click()"
      >
        <p class="text-2xl font-bold text-primary">＋</p>
        <p class="mt-2 text-xs font-bold">{{ images.length ? 'Add final image' : 'Add image' }}</p>
        <p class="mt-1 text-[10px] text-muted-foreground">
          JPEG, PNG, or WebP · {{ remaining }} slot{{ remaining === 1 ? '' : 's' }} remaining
        </p>
      </button>
    </div>
    <input
      ref="addInput"
      class="sr-only"
      type="file"
      :accept="PRODUCT_IMAGE_ACCEPT"
      @change="addFile(($event.target as HTMLInputElement).files?.[0]); ($event.target as HTMLInputElement).value = ''"
    />
    <input
      ref="replaceInput"
      class="sr-only"
      type="file"
      :accept="PRODUCT_IMAGE_ACCEPT"
      @change="replaceFile(($event.target as HTMLInputElement).files?.[0]); ($event.target as HTMLInputElement).value = ''"
    />
  </section>
</template>
