<script setup lang="ts">
import { ConfirmDialogHost } from '@/components/states'
import { Toaster } from '@/components/ui/sonner'
</script>

<template>
  <RouterView />
  <Toaster position="top-right" />
  <ConfirmDialogHost />
</template>
