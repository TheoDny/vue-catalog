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
</script>

<template>
  <div class="flex min-h-svh flex-col bg-page md:flex-row">
    <aside class="flex w-full shrink-0 flex-col border-b bg-card px-4 py-6 md:w-60 md:border-b-0 md:border-r">
      <p class="text-xs font-medium text-muted-foreground">Staff workspace</p>
      <RouterLink to="/staff/stock" class="mt-1 text-lg font-semibold text-primary">MyCatalog</RouterLink>
      <Button variant="link" class="mt-2 h-auto justify-start px-0" as-child>
        <RouterLink to="/">Open storefront ↗</RouterLink>
      </Button>
      <p class="mt-6 text-xs font-bold tracking-wide text-muted-foreground">OPERATIONS</p>
      <RouterLink v-for="item in nav.operations" :key="item.to" :to="item.to" class="mt-1 text-sm hover:text-primary">
        {{ item.label }}
      </RouterLink>
      <p class="mt-6 text-xs font-bold tracking-wide text-muted-foreground">CATALOG</p>
      <RouterLink v-for="item in nav.catalog" :key="item.to" :to="item.to" class="mt-1 text-sm hover:text-primary">
        {{ item.label }}
      </RouterLink>
      <template v-if="nav.admin.length">
        <p class="mt-6 text-xs font-bold tracking-wide text-muted-foreground">ADMIN</p>
        <RouterLink v-for="item in nav.admin" :key="item.to" :to="item.to" class="mt-1 text-sm hover:text-primary">
          {{ item.label }}
        </RouterLink>
      </template>
      <div class="mt-auto border-t pt-4 text-sm">
        <Button variant="ghost" class="mb-2 h-auto w-full justify-start px-0 font-semibold" as-child>
          <RouterLink to="/staff/profile">Profile</RouterLink>
        </Button>
        <div class="flex items-center gap-2">
          <StaffAvatar
            :photo-url="session.me?.photoUrl"
            :first-name="session.me?.firstName"
            :last-name="session.me?.lastName"
          />
          <div class="min-w-0">
            <p class="truncate font-medium">{{ session.me?.firstName }} {{ session.me?.lastName }}</p>
            <p class="text-muted-foreground">{{ session.me?.role }}</p>
          </div>
        </div>
        <Button variant="ghost" class="mt-2 px-0" type="button" @click="logout">Log out</Button>
      </div>
    </aside>
    <div class="min-w-0 flex-1 p-8">
      <slot />
    </div>
  </div>
</template>
