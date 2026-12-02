<script setup lang="ts">
import { getHome } from '@/api/storefront'
import HomePage from '@/components/storefront/HomePage.vue'
import { PageSkeleton } from '@/components/states'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { useQuery } from '@tanstack/vue-query'

const { data: home, isPending } = useQuery({ queryKey: ['home'], queryFn: getHome })
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-328 px-4 py-6 md:px-16">
      <PageSkeleton v-if="isPending" />
      <HomePage v-else-if="home" :home="home" />
    </main>
  </div>
</template>
