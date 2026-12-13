<script setup lang="ts">
import { visibleNav } from '@/lib/staff/_shared/staffNav'
import { useSessionStore } from '@/stores/session'
import {
  RiExternalLinkLine,
  RiFileList3Line,
  RiHistoryLine,
  RiFolder3Line,
  RiHome8Line,
  RiInboxArchiveLine,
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
const logoSrc = '/logo.png'
const nav = computed(() =>
  session.me ? visibleNav(session.me.role) : { operations: [], catalog: [], admin: [] },
)

const navIcons: Record<string, Component> = {
  '/staff/stock': RiStackLine,
  '/staff/movements': RiSwapLine,
  '/staff/restocks': RiInboxArchiveLine,
  '/staff/orders': RiFileList3Line,
  '/staff/categories': RiFolder3Line,
  '/staff/suppliers': RiTruckLine,
  '/staff/homepage': RiHome8Line,
  '/staff/logs': RiHistoryLine,
  '/staff/invitations': RiMailSendLine,
  '/staff/roles': RiShieldUserLine,
  '/staff/vat': RiPercentLine,
}

const linkClass =
  'nav-item mt-0.5 flex h-10 items-center gap-2.5 rounded-md px-4 text-sm text-ink/80 transition-colors hover:bg-card hover:text-primary'
const activeClass = 'bg-card font-bold text-primary'
</script>

<template>
  <div class="flex h-full flex-col overflow-y-auto py-4 md:py-5">
    <div class="flex items-center gap-3 px-5">
      <img :src="logoSrc" alt="" class="size-8 rounded-full" />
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
  </div>
</template>
