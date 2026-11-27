<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { getCart } from '@/api/cart'
import DeptNav from '@/components/storefront/DeptNav.vue'
import { useLogout } from '@/composables/useLogout'
import { cartBadgeCount } from '@/composables/useCartCount'
import { catalogSearchLocation } from '@/lib/catalogNav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const router = useRouter()
const { logout } = useLogout()
const search = defineModel<string>('search', { default: '' })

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

const sessionCart = useQuery({
  queryKey: ['cart'],
  queryFn: getCart,
  enabled: computed(() => !session.isGuest && session.loaded),
})

const cartCount = computed(() =>
  cartBadgeCount(guestCart.itemCount, sessionCart.data.value?.itemCount ?? null, session.isGuest),
)

function onSearchSubmit(): void {
  void router.push(catalogSearchLocation(search.value))
}
</script>

<template>
  <header class="border-b bg-card">
    <div class="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
      <RouterLink to="/" class="text-lg font-semibold text-primary">MyCatalog</RouterLink>
      <form class="flex flex-1" @submit.prevent="onSearchSubmit">
        <Input
          v-model="search"
          type="search"
          placeholder="Search products and brands"
          class="w-full"
        />
      </form>
      <Button variant="ghost" as-child>
        <RouterLink :to="accountTo">{{ accountLabel }}</RouterLink>
      </Button>
      <Button v-if="!session.isGuest" variant="ghost" type="button" @click="logout">Log out</Button>
      <Button variant="ghost" as-child>
        <RouterLink to="/cart">Cart · {{ cartCount }}</RouterLink>
      </Button>
    </div>
    <slot name="nav">
      <DeptNav />
    </slot>
  </header>
</template>
