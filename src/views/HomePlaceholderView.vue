<script setup lang="ts">
import { Button } from '@/components/ui/button'

const apiOrigin = import.meta.env.VITE_API_BASE_URL
</script>

<template>
  <main class="mx-auto flex min-h-svh max-w-lg flex-col justify-center gap-4 px-6">
    <p class="text-sm font-medium tracking-wide text-primary">MyCatalog</p>
    <h1 class="text-3xl font-semibold text-foreground">Catalog storefront</h1>
    <p class="text-muted-foreground">
      The Vue SPA talks to the Spring API at
      <code class="text-foreground">{{ apiOrigin }}</code>
      with cookie sessions. Storefront screens land on later feature branches.
    </p>
    <Button as="a" :href="`${apiOrigin}/api/v1/health`">API health</Button>
  </main>
</template>
