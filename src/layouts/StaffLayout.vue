<script setup lang="ts">
import StaffAvatar from '@/components/staff/StaffAvatar.vue'
import StaffWorkspaceNav from '@/components/staff/StaffWorkspaceNav.vue'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useLogout } from '@/composables/useLogout'
import { useSessionStore } from '@/stores/session'
import { RiLogoutBoxRLine, RiMenuLine } from '@remixicon/vue'
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

const session = useSessionStore()
const { logout } = useLogout()
const route = useRoute()
const navOpen = ref(false)
const displayName = computed(() => session.me?.firstName ?? 'Account')

watch(
  () => route.fullPath,
  () => {
    navOpen.value = false
  },
)
</script>

<template>
  <div class="flex h-svh flex-col overflow-hidden bg-page md:flex-row">
    <aside class="hidden w-56 shrink-0 bg-sidebar md:flex md:h-full md:flex-col">
      <StaffWorkspaceNav />
    </aside>
    <Sheet v-model:open="navOpen">
      <SheetContent side="left" class="bg-sidebar p-0 data-[side=left]:w-56 data-[side=left]:sm:max-w-56">
        <SheetHeader class="sr-only">
          <SheetTitle>Staff navigation</SheetTitle>
          <SheetDescription>Operations, catalog, and admin links</SheetDescription>
        </SheetHeader>
        <StaffWorkspaceNav />
      </SheetContent>
    </Sheet>
    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
      <header
        class="flex h-16 shrink-0 items-center gap-1 border-b bg-card/95 px-3 backdrop-blur-md md:h-18 md:justify-end md:px-8"
      >
        <Button
          variant="ghost"
          class="size-10 rounded-full md:hidden"
          type="button"
          aria-label="Open navigation"
          @click="navOpen = true"
        >
          <RiMenuLine class="size-5" />
        </Button>
        <RouterLink to="/staff/stock" class="truncate text-sm font-bold text-ink md:hidden">MyCatalog</RouterLink>
        <div class="ml-auto flex items-center gap-1 md:ml-0">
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
        </div>
      </header>
      <ScrollArea class="min-h-0 flex-1">
        <div class="p-3 xl:p-6">
          <slot />
        </div>
      </ScrollArea>
    </div>
  </div>
</template>
