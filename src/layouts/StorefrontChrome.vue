<script setup lang="ts">
import { getCart } from '@/api/cart'
import DeptNav from '@/components/storefront/DeptNav.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cartBadgeCount } from '@/composables/useCartCount'
import { useLogout } from '@/composables/useLogout'
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { catalogSearchLocation } from '@/lib/storefront/catalogNav'
import { staffInitials } from '@/lib/staff/profile/staffProfile'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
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
  if (session.isGuest) return '/login'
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

function onSearchSubmit(): void {
  mobileOpen.value = false
  void router.push(catalogSearchLocation(search.value))
}
</script>

<template>
  <header class="border-b bg-card">
    <div
      class="mx-auto flex max-w-328 items-center"
      :class="desktop ? 'h-19.5 gap-8 px-16' : 'h-16 gap-4 px-4 md:h-19.5 md:gap-8 md:px-16'"
    >
      <RouterLink to="/" class="flex shrink-0 items-center gap-2">
        <img src="/logo.png" alt="" :class="desktop ? 'size-8' : 'hidden size-8 md:block'" />
        <span class="font-bold text-ink" :class="desktop ? 'text-[25px]' : 'text-xl md:text-[25px]'">MyCatalog</span>
      </RouterLink>

      <form :class="desktop ? 'flex flex-1' : 'hidden flex-1 md:flex'" @submit.prevent="onSearchSubmit">
        <label class="relative flex h-10.5 w-full items-center">
          <svg class="pointer-events-none absolute left-5 size-4 text-muted-foreground" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" stroke="currentColor" stroke-width="2" />
            <path d="M11 11l3 3" stroke="currentColor" stroke-width="2" />
          </svg>
          <Input
            v-model="search"
            type="search"
            placeholder="Search products and brands"
            class="h-10.5 w-full rounded-full border bg-search px-5 pl-12 text-xs"
          />
        </label>
      </form>

      <div :class="desktop ? 'ml-auto flex items-center gap-6' : 'ml-auto hidden items-center gap-6 md:flex'">
        <span v-if="preview" class="text-sm">Account</span>
        <template v-else>
          <RouterLink v-if="session.isCustomer" :to="accountTo" class="flex items-center gap-3 text-sm font-bold">
            <span class="flex size-9 items-center justify-center rounded-full bg-soft text-xs font-bold text-primary">{{ initials }}</span>
            {{ accountLabel }}
          </RouterLink>
          <RouterLink v-else :to="accountTo" class="text-sm">{{ accountLabel }}</RouterLink>
          <Button v-if="!session.isGuest" variant="ghost" class="h-auto px-0 text-sm" type="button" @click="logout">Log out</Button>
        </template>
        <RouterLink
          to="/cart"
          class="flex h-10 min-w-24 items-center justify-center rounded-full bg-soft px-4 text-sm font-bold"
        >
          Cart · {{ cartCount }}
        </RouterLink>
      </div>

      <div v-if="!desktop" class="ml-auto flex items-center gap-4 text-xs font-medium md:hidden">
        <Sheet v-model:open="mobileOpen">
          <SheetTrigger as-child>
            <button class="text-muted-foreground" type="button">Search</button>
          </SheetTrigger>
          <SheetContent side="bottom" class="bg-page">
            <SheetHeader>
              <SheetTitle>Search</SheetTitle>
            </SheetHeader>
            <form class="px-4 pb-6" @submit.prevent="onSearchSubmit">
              <Input v-model="search" type="search" placeholder="Search products and brands" class="h-11 rounded-full bg-search" />
              <Button class="mt-3 w-full" type="submit">Search</Button>
            </form>
            <DeptNav class="border-t" @navigate="mobileOpen = false" />
          </SheetContent>
        </Sheet>
        <RouterLink to="/cart" class="font-medium text-ink">Cart {{ cartCount }}</RouterLink>
      </div>
    </div>
    <slot name="nav">
      <DeptNav :class="desktop ? 'block' : 'hidden md:block'" />
    </slot>
  </header>
</template>
