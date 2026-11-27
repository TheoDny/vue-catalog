<script setup lang="ts">
import { RouterLink } from 'vue-router'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { useLogout } from '@/composables/useLogout'

const { logout } = useLogout()
const links = [
  { to: '/account', label: 'Dashboard' },
  { to: '/account/information', label: 'Information' },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/orders', label: 'Orders' },
  { to: '/account/sessions', label: 'Sessions' },
]
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:flex-row">
      <aside class="w-full md:w-52">
        <p class="font-semibold">Account</p>
        <nav class="mt-3 flex flex-col gap-2 text-sm">
          <RouterLink v-for="link in links" :key="link.to" :to="link.to">{{ link.label }}</RouterLink>
          <button class="text-left text-primary" type="button" @click="logout">Log out</button>
        </nav>
      </aside>
      <section class="min-w-0 flex-1">
        <slot />
      </section>
    </div>
  </div>
</template>
