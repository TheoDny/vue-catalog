<script setup lang="ts">
import StaffAvatar from '@/components/staff/StaffAvatar.vue'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useLogout } from '@/composables/useLogout'
import { visibleNav } from '@/lib/staff/_shared/staffNav'
import { useSessionStore } from '@/stores/session'
import {
  RiExternalLinkLine,
  RiFileList3Line,
  RiFolder3Line,
  RiHome8Line,
  RiInboxArchiveLine,
  RiLogoutBoxRLine,
  RiMailSendLine,
  RiPercentLine,
  RiShieldUserLine,
  RiStackLine,
  RiSwapLine,
  RiTruckLine,
} from '@remixicon/vue'
import { computed, type Component } from 'vue'
import { RouterLink } from 'vue-router'

const session = useSessionStore()
const { logout } = useLogout()
const nav = computed(() =>
  session.me ? visibleNav(session.me.role) : { operations: [], catalog: [], admin: [] },
)

const displayName = computed(() => session.me?.firstName ?? 'Account')

const navIcons: Record<string, Component> = {
  '/staff/stock': RiStackLine,
  '/staff/movements': RiSwapLine,
  '/staff/restocks': RiInboxArchiveLine,
  '/staff/orders': RiFileList3Line,
  '/staff/categories': RiFolder3Line,
  '/staff/suppliers': RiTruckLine,
  '/staff/homepage': RiHome8Line,
  '/staff/invitations': RiMailSendLine,
  '/staff/roles': RiShieldUserLine,
  '/staff/vat': RiPercentLine,
}

const linkClass =
  'nav-item mt-0.5 flex h-10 items-center gap-2.5 rounded-md px-4 text-sm text-ink/80 transition-colors hover:bg-card hover:text-primary'
const activeClass = 'bg-card font-bold text-primary'
</script>

<template>
  <div class="flex h-svh flex-col overflow-hidden bg-page md:flex-row">
    <aside class="flex w-full shrink-0 flex-col overflow-y-auto bg-sidebar py-4 md:h-full md:w-56 md:py-5">
      <div class="flex items-center gap-3 px-5">
        <img src="/logo.png" alt="" class="size-8 rounded-full" />
        <div>
          <RouterLink to="/staff/stock" class="text-lg font-bold leading-none text-ink">MyCatalog</RouterLink>
          <p class="mt-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Staff workspace</p>
        </div>
      </div>
      <p class="mt-5 mb-2 px-5 text-[10px] font-bold tracking-wide text-muted-foreground">OPERATIONS</p>
      <RouterLink v-for="item in nav.operations" :key="item.to" :to="item.to" :class="linkClass" :active-class="activeClass">
        <component :is="navIcons[item.to]" class="size-4 shrink-0" />
        {{ item.label }}
      </RouterLink>
      <template v-if="nav.catalog.length">
        <p class="mt-5 mb-2 px-5 text-[10px] font-bold tracking-wide text-muted-foreground">CATALOG</p>
        <RouterLink v-for="item in nav.catalog" :key="item.to" :to="item.to" :class="linkClass" :active-class="activeClass">
          <component :is="navIcons[item.to]" class="size-4 shrink-0" />
          {{ item.label }}
        </RouterLink>
      </template>
      <template v-if="nav.admin.length">
        <p class="mt-5 mb-2 px-5 text-[10px] font-bold tracking-wide text-muted-foreground">ADMIN</p>
        <RouterLink v-for="item in nav.admin" :key="item.to" :to="item.to" :class="linkClass" :active-class="activeClass">
          <component :is="navIcons[item.to]" class="size-4 shrink-0" />
          {{ item.label }}
        </RouterLink>
      </template>
      <div class="mt-auto px-4 pt-4">
        <RouterLink
          to="/"
          class="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-card px-4 text-xs font-bold text-primary transition-colors hover:bg-muted"
        >
          Open storefront
          <RiExternalLinkLine class="size-3.5" />
        </RouterLink>
      </div>
    </aside>
    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
      <header class="flex h-16 shrink-0 items-center justify-end gap-1 border-b bg-card/95 px-4 backdrop-blur-md md:h-18 md:px-8">
        <RouterLink
          to="/staff/profile"
          class="inline-flex h-10 max-w-56 items-center gap-2 rounded-full px-2 pr-3 text-sm font-medium text-ink transition-colors hover:bg-muted hover:text-primary"
        >
          <StaffAvatar
            :photo-url="session.me?.photoUrl"
            :first-name="session.me?.firstName"
            :last-name="session.me?.lastName"
            size-class="size-8 text-primary"
          />
          <span class="truncate">{{ displayName }}</span>
        </RouterLink>
        <Button
          variant="ghost"
          class="size-10 rounded-full text-muted-foreground hover:text-destructive"
          type="button"
          aria-label="Log out"
          @click="logout"
        >
          <RiLogoutBoxRLine class="size-4" />
        </Button>
      </header>
      <ScrollArea class="min-h-0 flex-1">
        <div class="p-3 xl:p-6">
          <slot />
        </div>
      </ScrollArea>
    </div>
  </div>
</template>
