<script setup lang="ts">
import { getCart } from '@/api/cart'
import DeptNav from '@/components/storefront/DeptNav.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cartBadgeCount } from '@/composables/useCartCount'
import { useLogout } from '@/composables/useLogout'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { staffInitials } from '@/lib/staff/profile/staffProfile'
import { catalogSearchLocation } from '@/lib/storefront/catalogNav'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { RiLogoutBoxRLine, RiSearchLine, RiShoppingBag3Line, RiUser3Line } from '@remixicon/vue'
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const props = defineProps<{
  /** Always render the desktop header (staff homepage preview). */
  desktop?: boolean
  /** Shopper chrome only: hide Staff workspace and Log out. */
  preview?: boolean
}>()

const session = useSessionStore()
const guestCart = useGuestCartStore()
const router = useRouter()
const { logout } = useLogout()
const search = defineModel<string>('search', { default: '' })
const mobileOpen = ref(false)
const desktop = computed(() => Boolean(props.desktop))

const accountTo = computed(() => {
  if (!session.loaded || session.isGuest) return '/login'
  if (session.isCustomer) return '/account'
  return '/staff/stock'
})

const accountLabel = computed(() => {
  if (session.isGuest) return 'Account'
  if (session.isStaff) return 'Staff workspace'
  return session.me?.firstName ?? 'Account'
})

const initials = computed(() =>
  session.me ? staffInitials(session.me.firstName, session.me.lastName) : '',
)

const sessionCart = useReactiveQuery({
  queryKey: ['cart'],
  queryFn: getCart,
  enabled: computed(() => !session.isGuest && session.loaded),
})

const cartCount = computed(() =>
  cartBadgeCount(guestCart.itemCount, sessionCart.data?.itemCount ?? null, session.isGuest),
)

const cartLabel = computed(() => `Cart · ${cartCount.value}`)

function onSearchSubmit(): void {
  mobileOpen.value = false
  void router.push(catalogSearchLocation(search.value))
}

function goAccount(): void {
  mobileOpen.value = false
  void router.push(accountTo.value)
}

const barClass = computed(() =>
  desktop.value ? 'h-19.5 gap-8 px-16' : 'h-16 gap-3 px-4 md:h-19.5 md:gap-8 md:px-16',
)
const searchFormClass = computed(() => (desktop.value ? 'flex flex-1' : 'hidden flex-1 md:flex'))
const desktopActionsClass = computed(() =>
  desktop.value ? 'ml-auto flex items-center gap-3' : 'ml-auto hidden items-center gap-3 md:flex',
)
</script>

<template>
  <div :class="preview ? 'bg-page' : 'min-h-svh bg-page'">
    <header class="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md">
    <div class="mx-auto flex max-w-328 items-center" :class="barClass">
      <RouterLink
        to="/"
        class="flex shrink-0 items-center gap-2 rounded-lg outline-none transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <img
          src="/logo.png"
          alt=""
          class="size-8 rounded-full"
          :class="desktop ? '' : 'hidden md:block'"
        />
        <span
          class="font-bold tracking-tight text-ink"
          :class="desktop ? 'text-[25px]' : 'text-xl md:text-[25px]'"
        >
          MyCatalog
        </span>
      </RouterLink>

      <form :class="searchFormClass" role="search" @submit.prevent="onSearchSubmit">
        <label class="relative flex h-10.5 w-full items-center">
          <span class="sr-only">Search products and brands</span>
          <RiSearchLine class="pointer-events-none absolute left-4 size-4 text-muted-foreground" />
          <Input
            v-model="search"
            type="search"
            placeholder="Search products and brands"
            class="h-10.5 w-full rounded-full border-transparent bg-search px-5 pl-11 text-sm shadow-none transition-colors focus-visible:border-primary/25 focus-visible:bg-card"
          />
        </label>
      </form>

      <div :class="desktopActionsClass">
        <span v-if="preview" class="px-2 text-sm text-muted-foreground">Account</span>
        <template v-else>
          <RouterLink
            :to="accountTo"
            class="inline-flex h-10 max-w-44 items-center gap-2 rounded-full px-2 pr-3 text-sm font-medium text-ink transition-colors hover:bg-muted hover:text-primary"
          >
            <span
              v-if="!session.isGuest"
              class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-primary"
            >
              {{ initials }}
            </span>
            <RiUser3Line v-else class="size-4" />
            <span class="truncate">{{ accountLabel }}</span>
          </RouterLink>
          <Button
            v-if="!session.isGuest"
            variant="ghost"
            class="size-10 rounded-full text-muted-foreground hover:text-destructive"
            type="button"
            aria-label="Log out"
            @click="logout"
          >
            <RiLogoutBoxRLine class="size-4" />
          </Button>
        </template>
        <RouterLink
          to="/cart"
          :aria-label="cartLabel"
          class="inline-flex h-10 min-w-24 items-center justify-center gap-2 rounded-full bg-muted px-4 text-sm font-bold text-ink transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <RiShoppingBag3Line class="size-4" />
          {{ cartLabel }}
        </RouterLink>
      </div>

      <div v-if="!desktop" class="ml-auto flex items-center gap-1 md:hidden">
        <Sheet v-model:open="mobileOpen">
          <SheetTrigger as-child>
            <button
              class="inline-flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-muted"
              type="button"
              aria-label="Search and browse"
            >
              <RiSearchLine class="size-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" class="rounded-t-2xl bg-page">
            <SheetHeader>
              <SheetTitle>Search</SheetTitle>
            </SheetHeader>
            <form class="space-y-3 px-4 pb-4" role="search" @submit.prevent="onSearchSubmit">
              <label class="relative flex items-center">
                <span class="sr-only">Search products and brands</span>
                <RiSearchLine class="pointer-events-none absolute left-4 size-4 text-muted-foreground" />
                <Input
                  v-model="search"
                  type="search"
                  placeholder="Search products and brands"
                  class="h-11 rounded-full border-transparent bg-search pl-11"
                />
              </label>
              <Button class="h-11 w-full rounded-full font-bold" type="submit">Search</Button>
            </form>
            <div v-if="!preview" class="flex items-center gap-2 border-t px-4 py-3">
              <Button variant="outline" class="flex-1 rounded-full" type="button" @click="goAccount">
                {{ accountLabel }}
              </Button>
              <Button
                v-if="!session.isGuest"
                variant="ghost"
                class="rounded-full text-destructive"
                type="button"
                @click="logout"
              >
                Log out
              </Button>
            </div>
            <DeptNav class="border-t" @navigate="mobileOpen = false" />
          </SheetContent>
        </Sheet>
        <RouterLink
          v-if="!preview"
          :to="accountTo"
          class="inline-flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-muted"
          :aria-label="accountLabel"
        >
          <RiUser3Line class="size-5" />
        </RouterLink>
        <RouterLink
          to="/cart"
          :aria-label="cartLabel"
          class="inline-flex h-10 items-center gap-1.5 rounded-full bg-muted px-3 text-xs font-bold text-ink"
        >
          <RiShoppingBag3Line class="size-4" />
          {{ cartCount }}
        </RouterLink>
      </div>
    </div>
      <slot name="nav">
        <DeptNav :class="desktop ? 'block' : 'hidden md:block'" />
      </slot>
    </header>
    <slot />
  </div>
</template>
