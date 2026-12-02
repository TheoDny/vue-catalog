<script setup lang="ts">
import { RouterLink } from 'vue-router'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { useLogout } from '@/composables/useLogout'
import { useSessionStore } from '@/stores/session'

const { logout } = useLogout()
const session = useSessionStore()
const links = [
  { to: '/account', label: 'Overview', exact: true },
  { to: '/account/information', label: 'Account information' },
  { to: '/account/addresses', label: 'Delivery addresses' },
  { to: '/account/sessions', label: 'Active sessions' },
  { to: '/account/orders', label: 'My orders' },
]
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <div class="mx-auto flex max-w-328 flex-col gap-6 px-4 py-5 md:flex-row md:px-16">
      <aside class="flex w-full flex-col rounded-2xl border bg-card p-6 md:h-160.5 md:w-60">
        <h2 class="text-xl font-bold">My account</h2>
        <nav class="mt-4 flex flex-col text-sm font-medium">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="flex h-11 items-center justify-between rounded-md px-4"
            :active-class="link.exact ? undefined : 'bg-nav text-primary'"
            exact-active-class="bg-nav text-primary"
          >
            {{ link.label }}
          </RouterLink>
          <div class="mt-3 border-t" />
          <button class="mt-4 px-4 text-left font-medium text-destructive" type="button" @click="logout">Log out</button>
        </nav>
        <div class="mt-auto rounded-lg bg-soft p-4">
          <p class="text-xs text-muted-foreground">Signed in as</p>
          <p class="mt-1 truncate text-sm font-bold">{{ session.me?.email }}</p>
          <p class="mt-1 text-xs text-muted-foreground">{{ session.me?.role }}</p>
        </div>
      </aside>
      <section class="min-w-0 flex-1">
        <slot />
      </section>
    </div>
  </div>
</template>
