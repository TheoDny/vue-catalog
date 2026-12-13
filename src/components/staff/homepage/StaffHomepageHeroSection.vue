<script setup lang="ts">
/** Empty-carousel hero copy shown on Home when there are no slides. */
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { HOMEPAGE_CTA_MAX, HOMEPAGE_KICKER_MAX, HOMEPAGE_TITLE_MAX } from '@/lib/staff/homepage/staffHomepage'

const kicker = defineModel<string>('kicker', { required: true })
const title = defineModel<string>('title', { required: true })
const ctaLabel = defineModel<string>('ctaLabel', { required: true })
const ctaHref = defineModel<string>('ctaHref', { required: true })
</script>

<template>
  <section class="rounded-md border bg-soft p-4">
    <h2 class="text-lg font-bold">2. Empty-carousel hero</h2>
    <p class="mt-1 text-[10px] text-muted-foreground">
      Shown on Home only when there are no slides. Blank fields use storefront fallbacks.
    </p>
    <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">KICKER</Label>
    <Input v-model="kicker" class="mt-1 h-9" :maxlength="HOMEPAGE_KICKER_MAX" />
    <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">TITLE</Label>
    <Input v-model="title" class="mt-1 h-9" :maxlength="HOMEPAGE_TITLE_MAX" />
    <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">BUTTON LABEL</Label>
    <Input v-model="ctaLabel" class="mt-1 h-9" :maxlength="HOMEPAGE_CTA_MAX" />
    <Label class="mt-3 block text-[10px] font-bold tracking-wide text-muted-foreground">BUTTON LINK</Label>
    <Input v-model="ctaHref" class="mt-1 h-9" placeholder="/catalog" />
  </section>
</template>
