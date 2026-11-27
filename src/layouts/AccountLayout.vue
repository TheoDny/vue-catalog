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
    <div class="mx-auto flex max-w-[1312px] flex-col gap-6 px-4 py-5 md:flex-row md:px-8">
      <aside class="flex w-full flex-col rounded-2xl border bg-card p-6 md:w-60">
        <h2 class="text-xl font-bold">My account</h2>
        <nav class="mt-4 flex flex-col text-sm font-medium">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="flex h-11 items-center rounded-md px-4"
            :active-class="link.exact ? undefined : 'bg-nav text-primary'"
            exact-active-class="bg-nav text-primary"
          >
            {{ link.label }}
          </RouterLink>
          <button class="mt-4 px-4 text-left text-[#b42318]" type="button" @click="logout">Log out</button>
        </nav>
        <p class="mt-auto pt-6 text-xs text-muted-foreground">
          Signed in as {{ session.me?.email }}
        </p>
      </aside>
      <section class="min-w-0 flex-1">
        <slot />
      </section>
    </div>
  </div>
</template>
