<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
  kicker: string
  title: string
  subtitle?: string
  asideTitle?: string
  asideKicker?: string
  asideBody?: string
}>()
</script>

<template>
  <div class="flex min-h-svh flex-col md:flex-row">
    <aside
      class="relative hidden overflow-hidden bg-gradient-to-br from-hero-from to-hero-to px-16 py-10 text-white md:flex md:w-[42%] md:flex-col"
    >
      <div class="pointer-events-none absolute -bottom-32 -left-32 size-120 rounded-full bg-gold opacity-[0.08]" />
      <div class="pointer-events-none absolute -top-24 -right-10 size-95 rounded-full bg-white opacity-[0.04]" />
      <div class="relative flex items-center gap-3">
        <img src="/logo.png" alt="" class="size-9.5 rounded-full" />
        <p class="text-[27px] font-bold">MyCatalog</p>
      </div>
      <div class="relative flex min-h-0 flex-1 flex-col" :class="asideKicker ? '' : $slots.asideCard ? 'justify-start pt-12' : ''">
        <p v-if="asideKicker" class="mt-32 text-sm font-bold uppercase tracking-[2.4px] text-gold">{{ asideKicker }}</p>
        <h1
          class="relative mt-4 text-[42px] font-bold leading-tight"
          :class="asideKicker || $slots.asideCard ? '' : 'mt-auto mb-24'"
        >
          <slot name="aside">{{ asideTitle ?? 'Welcome back' }}</slot>
        </h1>
        <p v-if="asideBody" class="relative mt-6 text-lg text-white/80">{{ asideBody }}</p>
        <div v-if="$slots.asideCard" class="relative mt-6">
          <slot name="asideCard" />
        </div>
      </div>
      <p v-if="$slots.asideFoot" class="relative mt-auto pb-16 text-xs text-white/60">
        <slot name="asideFoot" />
      </p>
    </aside>
    <section class="relative flex flex-1 items-center justify-center bg-page p-6 md:p-0">
      <RouterLink to="/" class="absolute right-4 top-8 text-sm font-medium md:right-16">← Back to store</RouterLink>
      <div class="w-full max-w-120 rounded-3xl bg-card px-8 py-12 shadow-lg md:min-h-160 md:px-14 md:pt-16">
        <p class="text-sm font-bold uppercase tracking-[1.8px] text-primary">{{ kicker }}</p>
        <h2 class="mt-4 text-4xl font-bold">{{ title }}</h2>
        <p v-if="subtitle" class="mt-2 text-base text-muted-foreground">{{ subtitle }}</p>
        <div class="mt-6">
          <slot />
        </div>
      </div>
    </section>
  </div>
</template>
