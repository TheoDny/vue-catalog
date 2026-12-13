<script setup lang="ts">
import { ref } from 'vue'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'
import { putMePhoto } from '@/api/account'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cropCanvasToPhotoBlob, PHOTO_CROP_SIZE } from '@/lib/staff/profile/staffProfile'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'

const open = defineModel<boolean>('open', { default: false })
const src = defineModel<string>('src', { default: '' })
const session = useSessionStore()
const cropper = ref<{ getResult: () => { canvas?: HTMLCanvasElement } } | null>(null)

async function apply(): Promise<void> {
  const canvas = cropper.value?.getResult().canvas
  if (!canvas) return
  try {
    const blob = await cropCanvasToPhotoBlob(canvas)
    await putMePhoto(blob)
    await session.load()
    toastSuccess('profile-updated')
    open.value = false
  } catch (cause) {
    toastFailure(cause, 'Unable to update photo.')
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-lg">
      <DialogHeader>
        <DialogTitle>Crop photo ({{ PHOTO_CROP_SIZE }} × {{ PHOTO_CROP_SIZE }})</DialogTitle>
      </DialogHeader>
      <Cropper
        v-if="src"
        ref="cropper"
        class="h-80"
        :src="src"
        :stencil-props="{ aspectRatio: 1 }"
        image-restriction="stencil"
      />
      <DialogFooter>
        <Button type="button" @click="apply">Upload</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
