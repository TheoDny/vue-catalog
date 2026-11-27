<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLogout } from '@/composables/useLogout'
import { visibleNav } from '@/lib/staffNav'
import StaffAvatar from '@/components/staff/StaffAvatar.vue'
import { Button } from '@/components/ui/button'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const { logout } = useLogout()
const nav = computed(() =>
  session.me ? visibleNav(session.me.role) : { operations: [], catalog: [], admin: [] },
)

const linkClass = 'nav-item mt-0.5 flex h-10 items-center rounded-md px-6 text-sm hover:text-primary'
const activeClass = 'bg-card font-bold text-primary'
</script>

<template>
  <div class="flex min-h-svh flex-col bg-page md:flex-row">
    <aside class="flex w-full shrink-0 flex-col bg-sidebar px-0 py-5 md:w-[250px]">
      <div class="flex items-center gap-3 px-5">
        <span class="size-8 rounded-full bg-gold" aria-hidden="true" />
        <div>
          <RouterLink to="/staff/stock" class="text-lg font-bold leading-none text-ink">MyCatalog</RouterLink>
          <p class="mt-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Staff workspace</p>
        </div>
      </div>
      <RouterLink to="/" class="mt-4 px-6 text-xs font-bold text-primary">Open storefront ↗</RouterLink>
      <p class="mt-5 mb-2 px-6 text-[10px] font-bold tracking-wide text-muted-foreground">OPERATIONS</p>
      <RouterLink v-for="item in nav.operations" :key="item.to" :to="item.to" :class="linkClass" :active-class="activeClass">
        {{ item.label }}
      </RouterLink>
      <p class="mt-5 mb-2 px-6 text-[10px] font-bold tracking-wide text-muted-foreground">CATALOG</p>
      <RouterLink v-for="item in nav.catalog" :key="item.to" :to="item.to" :class="linkClass" :active-class="activeClass">
        {{ item.label }}
      </RouterLink>
      <template v-if="nav.admin.length">
        <p class="mt-5 mb-2 px-6 text-[10px] font-bold tracking-wide text-muted-foreground">ADMIN</p>
        <RouterLink v-for="item in nav.admin" :key="item.to" :to="item.to" :class="linkClass" :active-class="activeClass">
          {{ item.label }}
        </RouterLink>
      </template>
      <div class="mt-auto px-4 pb-4">
        <RouterLink to="/staff/profile" class="mb-2 flex h-10 items-center rounded-md px-3 text-sm font-bold" active-class="bg-card text-primary">
          Profile
        </RouterLink>
        <div class="flex items-center gap-2 rounded-md border bg-card px-3 py-2">
          <StaffAvatar
            :photo-url="session.me?.photoUrl"
            :first-name="session.me?.firstName"
            :last-name="session.me?.lastName"
          />
          <div class="min-w-0">
            <p class="truncate text-xs font-bold">{{ session.me?.firstName }} {{ session.me?.lastName }}</p>
            <p class="text-[11px] text-muted-foreground">{{ session.me?.role }}</p>
          </div>
        </div>
        <Button class="mt-2 h-10 w-full border border-destructive text-destructive" variant="ghost" type="button" @click="logout">
          Log out
        </Button>
      </div>
    </aside>
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-[72px] items-center justify-end border-b px-8 text-sm">
        {{ session.me?.role }} · Account
      </header>
      <div class="flex-1 p-8">
        <slot />
      </div>
    </div>
  </div>
</template>
