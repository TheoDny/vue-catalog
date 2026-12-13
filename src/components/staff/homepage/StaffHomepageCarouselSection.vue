<script setup lang="ts">
/** Staff editor for Home header slides: reorder, overlay copy, upload, and remove. */
import { uploadHomepageSlide } from '@/api/staff'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { isValidHomepageHref } from '@/lib/storefront/homepageHref'
import { staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'
import {
  HOMEPAGE_CTA_MAX,
  HOMEPAGE_KICKER_MAX,
  HOMEPAGE_SLOT_LIMIT,
  HOMEPAGE_TITLE_MAX,
  homepageDragShouldStart,
  moveHomepageItem,
  slideFileName,
  type HomepageSlideCopy,
} from '@/lib/staff/homepage/staffHomepage'
import { toastSuccess } from '@/lib/toasts'
import { RiAddLine, RiImageAddLine } from '@remixicon/vue'
import { computed, ref } from 'vue'

const slideIds = defineModel<string[]>('slideIds', { required: true })
const slideCopy = defineModel<Record<string, HomepageSlideCopy>>('slideCopy', { required: true })
const hrefError = defineModel<string | null>('hrefError', { required: true })
const saving = defineModel<boolean>('saving', { required: true })

const props = defineProps<{
  slides: StaffRow[]
}>()

const emit = defineEmits<{
  remove: [itemId: string]
  added: []
}>()

const addingSlide = ref(false)
const href = ref('/catalog')
const addKicker = ref('')
const addTitle = ref('')
const addCtaLabel = ref('')
const file = ref<File | null>(null)
const fileKey = ref(0)
const slideDragFrom = ref<number | null>(null)
const slideDragOver = ref<number | null>(null)

const canAdd = computed(() => props.slides.length < HOMEPAGE_SLOT_LIMIT)

function copyFor(slideId: string): HomepageSlideCopy {
  return slideCopy.value[slideId] ?? { href: '/', kicker: '', title: '', ctaLabel: '' }
}

function setSlideCopy(slideId: string, field: keyof HomepageSlideCopy, value: string | number): void {
  slideCopy.value = { ...slideCopy.value, [slideId]: { ...copyFor(slideId), [field]: String(value) } }
}

function onSlideDragStart(event: DragEvent, index: number): void {
  if (!homepageDragShouldStart(event)) return
  slideDragFrom.value = index
}

function onSlideDragOver(event: DragEvent, index: number): void {
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
  slideDragOver.value = index
}

function dropSlide(to: number): void {
  const from = slideDragFrom.value
  slideDragFrom.value = null
  slideDragOver.value = null
  if (from == null) return
  slideIds.value = moveHomepageItem(slideIds.value, from, to)
}

async function addSlide(): Promise<void> {
  hrefError.value = null
  if (!file.value) {
    hrefError.value = 'Choose a JPEG, PNG, or WebP image.'
    return
  }
  if (!isValidHomepageHref(href.value)) {
    hrefError.value = 'Use an internal path such as /catalog?category=audio.'
    return
  }
  saving.value = true
  try {
    await uploadHomepageSlide(file.value, href.value.trim(), {
      kicker: addKicker.value.trim(),
      title: addTitle.value.trim(),
      ctaLabel: addCtaLabel.value.trim(),
    })
    toastSuccess('saved')
    file.value = null
    fileKey.value += 1
    href.value = '/catalog'
    addKicker.value = ''
    addTitle.value = ''
    addCtaLabel.value = ''
    addingSlide.value = false
    emit('added')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="rounded-md border bg-soft p-4">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold">1. Header carousel</h2>
        <p class="mt-1 text-[10px] text-muted-foreground">Drag to reorder · every image requires an internal link</p>
      </div>
      <span class="text-xs text-muted-foreground">{{ slides.length }} / {{ HOMEPAGE_SLOT_LIMIT }} images</span>
    </div>

    <p v-if="!slides.length" class="mt-3 rounded-md border border-dashed bg-card px-3 py-4 text-xs text-muted-foreground">
      No header images yet. Add up to {{ HOMEPAGE_SLOT_LIMIT }} slides with an internal path.
    </p>

    <article
      v-for="(slide, index) in slides"
      :key="staffStr(slide, 'id')"
      class="mt-3 rounded-md border bg-card p-3"
      :class="slideDragOver === index ? 'ring-2 ring-primary' : ''"
      draggable="true"
      @dragstart="onSlideDragStart($event, index)"
      @dragover="onSlideDragOver($event, index)"
      @dragleave="slideDragOver = slideDragOver === index ? null : slideDragOver"
      @drop.prevent="dropSlide(index)"
      @dragend="slideDragFrom = null; slideDragOver = null"
    >
      <div class="flex items-start gap-3">
        <button
          class="mt-8 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing"
          type="button"
          data-drag-handle
          draggable="true"
          aria-label="Drag to reorder slide"
          @dragstart="onSlideDragStart($event, index)"
        >
          ≡
        </button>
        <div class="h-20 w-32 shrink-0 overflow-hidden rounded-md bg-muted">
          <img
            v-if="staffStr(slide, 'imageUrl', '') !== '—'"
            :src="staffStr(slide, 'imageUrl')"
            alt=""
            class="size-full object-cover"
            draggable="false"
          />
          <span v-else class="grid size-full place-items-center text-[10px] font-bold text-muted-foreground">IMG</span>
        </div>
        <div class="min-w-0 grow space-y-2">
          <p class="truncate text-xs font-bold">{{ slideFileName(slide) }}</p>
          <Input
            class="h-8 text-xs"
            placeholder="/catalog?category=audio"
            :model-value="copyFor(staffStr(slide, 'id')).href"
            @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'href', $event)"
          />
          <Input
            class="h-8 text-xs"
            placeholder="Kicker"
            :maxlength="HOMEPAGE_KICKER_MAX"
            :model-value="copyFor(staffStr(slide, 'id')).kicker"
            @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'kicker', $event)"
          />
          <Input
            class="h-8 text-xs"
            placeholder="Headline"
            :maxlength="HOMEPAGE_TITLE_MAX"
            :model-value="copyFor(staffStr(slide, 'id')).title"
            @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'title', $event)"
          />
          <Input
            class="h-8 text-xs"
            placeholder="Button label"
            :maxlength="HOMEPAGE_CTA_MAX"
            :model-value="copyFor(staffStr(slide, 'id')).ctaLabel"
            @update:model-value="setSlideCopy(staffStr(slide, 'id'), 'ctaLabel', $event)"
          />
          <Button
            class="h-7 px-2 text-[10px] font-bold text-destructive hover:bg-destructive/10 hover:text-destructive"
            variant="ghost"
            type="button"
            :disabled="saving"
            @click="emit('remove', staffStr(slide, 'id'))"
          >
            Remove
          </Button>
        </div>
      </div>
    </article>

    <p v-if="hrefError" class="mt-2 text-xs text-destructive">{{ hrefError }}</p>

    <form v-if="canAdd && addingSlide" class="mt-3 space-y-3 rounded-md border bg-card p-3" @submit.prevent="addSlide">
      <div>
        <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">INTERNAL LINK</Label>
        <Input v-model="href" class="mt-1 h-9" placeholder="/catalog?category=audio" />
      </div>
      <div>
        <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">KICKER · HEADLINE · BUTTON</Label>
        <Input v-model="addKicker" class="mt-1 h-8 text-xs" placeholder="Kicker" :maxlength="HOMEPAGE_KICKER_MAX" />
        <Input v-model="addTitle" class="mt-1 h-8 text-xs" placeholder="Headline" :maxlength="HOMEPAGE_TITLE_MAX" />
        <Input v-model="addCtaLabel" class="mt-1 h-8 text-xs" placeholder="Button label" :maxlength="HOMEPAGE_CTA_MAX" />
      </div>
      <div>
        <Label class="text-[10px] font-bold tracking-wide text-muted-foreground">IMAGE · JPEG, PNG, WEBP</Label>
        <label
          class="mt-1 flex h-9 cursor-pointer items-center justify-between rounded-md border bg-page px-3 text-xs text-muted-foreground"
        >
          <span class="truncate">{{ file?.name ?? 'Choose image' }}</span>
          <RiImageAddLine class="size-4 shrink-0" />
          <input
            :key="fileKey"
            class="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            @change="file = ($event.target as HTMLInputElement).files?.[0] ?? null"
          />
        </label>
      </div>
      <div class="flex gap-2">
        <Button class="h-8 px-3 text-xs font-bold" type="submit" :disabled="saving">+ Add image</Button>
        <Button class="h-8 px-3 text-xs font-bold" variant="ghost" type="button" @click="addingSlide = false">
          Cancel
        </Button>
      </div>
    </form>
    <Button
      v-else-if="canAdd"
      class="mt-3 h-7 px-3 text-xs font-bold"
      variant="outline"
      type="button"
      @click="addingSlide = true"
    >
      <RiAddLine class="size-3.5" />
      Add image
    </Button>
  </section>
</template>
