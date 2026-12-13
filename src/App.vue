<script lang="ts">
/** Hide the boot spinner unless GET /me is still pending after this delay. */
export const SESSION_BOOT_SPINNER_MS = 3000
</script>

<script setup lang="ts">
import { ConfirmDialogHost } from '@/components/states'
import { Spinner } from '@/components/ui/spinner'
import { Toaster } from '@/components/ui/sonner'
import { useSessionStore } from '@/stores/session'
import { onUnmounted, ref, watch } from 'vue'

const session = useSessionStore()
const showBoot = ref(false)
let bootTimer: ReturnType<typeof setTimeout> | undefined

watch(
  () => session.loaded,
  (loaded) => {
    if (loaded) {
      showBoot.value = false
      if (bootTimer !== undefined) {
        clearTimeout(bootTimer)
        bootTimer = undefined
      }
      return
    }
    if (bootTimer !== undefined || showBoot.value) return
    bootTimer = setTimeout(() => {
      bootTimer = undefined
      if (!session.loaded) showBoot.value = true
    }, SESSION_BOOT_SPINNER_MS)
  },
  { immediate: true },
)

onUnmounted(() => {
  if (bootTimer !== undefined) clearTimeout(bootTimer)
})
</script>

<template>
  <div
    v-if="!session.loaded && showBoot"
    class="flex min-h-svh flex-col items-center justify-center gap-3"
    data-testid="session-boot"
  >
    <Spinner class="size-8" />
    <p class="text-muted-foreground text-sm">En attente de la réponse du serveur</p>
  </div>
  <template v-else-if="session.loaded">
    <RouterView />
    <Toaster position="top-right" />
    <ConfirmDialogHost />
  </template>
</template>
