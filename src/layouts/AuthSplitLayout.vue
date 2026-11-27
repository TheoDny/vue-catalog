<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{
  kicker: string
  title: string
  subtitle?: string
  asideTitle?: string
}>()
</script>

<template>
  <div class="flex min-h-svh flex-col md:flex-row">
    <aside
      class="relative hidden bg-gradient-to-br from-hero-from to-hero-to px-16 py-10 text-white md:flex md:w-[42%] md:flex-col"
    >
      <p class="text-[27px] font-bold">MyCatalog</p>
      <h1 class="mt-auto mb-24 text-[42px] font-bold leading-tight">
        <slot name="aside">{{ asideTitle ?? 'Welcome back' }}</slot>
      </h1>
    </aside>
    <section class="relative flex flex-1 items-center justify-center bg-page p-6 md:p-0">
      <RouterLink to="/" class="absolute right-4 top-8 text-sm md:right-16">← Back to store</RouterLink>
      <div class="w-full max-w-[480px] rounded-3xl bg-card px-8 py-12 shadow-lg md:px-14">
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
