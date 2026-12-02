<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { getOverview } from '@/api/account'
import OrderProgress from '@/components/account/OrderProgress.vue'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { PageSkeleton } from '@/components/states'
import { isDefaultAddress } from '@/lib/account/address/addressDefault'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const overview = useReactiveQuery({ queryKey: ['account-overview'], queryFn: getOverview })

const greetingName = computed(() => overview.data?.firstName ?? session.me?.firstName ?? '')
const defaultAddress = computed(() => {
  const item = overview.data?.defaultAddress
  if (!item) return null
  return isDefaultAddress(item) || item ? item : null
})
const current = computed(() => overview.data?.currentOrder)
const recent = computed(() => overview.data?.recentOrder)
</script>

<template>
  <AccountLayout>
    <PageSkeleton v-if="overview.isPending" />
    <template v-else>
      <p class="text-xs text-muted-foreground">Home / My account</p>
      <h1 class="mt-2 text-[32px] font-extrabold">Good afternoon, {{ greetingName }}</h1>
      <p class="mt-1 text-sm text-muted-foreground">Here is what is happening with your account.</p>
      <section v-if="current" class="relative mt-6 rounded-2xl bg-gradient-to-br from-hero-from to-hero-to px-8 py-5 text-white shadow">
        <p class="text-xs font-bold uppercase tracking-wide text-gold">Current order</p>
        <h2 class="mt-2 text-[22px] font-bold">{{ current.reference }}</h2>
        <div class="mt-3 text-white">
          <OrderProgress :status="current.status" />
        </div>
        <Button class="mt-4 bg-gold font-bold text-ink hover:bg-gold/90" as-child>
          <RouterLink :to="`/account/orders/${current.id}`">View this order</RouterLink>
        </Button>
      </section>
      <section v-else class="relative mt-6 rounded-2xl bg-gradient-to-br from-hero-from to-hero-to px-8 py-5 text-white shadow">
        <p class="text-xs font-bold uppercase tracking-wide text-gold">Current order</p>
        <h2 class="mt-2 text-[22px] font-bold">Follow your orders from this workspace</h2>
        <p class="mt-1 text-sm text-white/80">No live tracking yet</p>
        <Button class="mt-4 bg-gold font-bold text-ink hover:bg-gold/90" as-child>
          <RouterLink to="/account/orders">View orders</RouterLink>
        </Button>
      </section>
      <div class="mt-6 grid gap-6 md:grid-cols-2">
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <h2 class="text-xl font-bold">Default delivery address</h2>
          <div v-if="defaultAddress" class="mt-4 text-sm">
            <p class="font-bold">{{ defaultAddress.fullName }}</p>
            <p class="mt-1 text-muted-foreground">{{ defaultAddress.line1 }}</p>
            <p class="text-muted-foreground">{{ defaultAddress.postalCode }} {{ defaultAddress.city }}, France</p>
          </div>
          <p v-else class="mt-4 text-sm text-muted-foreground">No address saved yet.</p>
          <RouterLink to="/account/addresses" class="mt-6 block text-sm font-bold text-primary">Manage delivery addresses →</RouterLink>
        </section>
        <section class="rounded-2xl border bg-card p-6 shadow-sm">
          <h2 class="text-xl font-bold">Account shortcuts</h2>
          <div class="mt-4 grid grid-cols-2 gap-4">
            <RouterLink to="/account/information" class="flex h-13.5 items-center justify-between rounded-md bg-soft px-4 text-sm font-bold">
              Account information <span class="text-xl text-primary">:</span>
            </RouterLink>
            <RouterLink to="/account/sessions" class="flex h-13.5 items-center justify-between rounded-md bg-soft px-4 text-sm font-bold">
              Active sessions <span class="text-xl text-primary">:</span>
            </RouterLink>
            <RouterLink to="/account/orders" class="flex h-13.5 items-center justify-between rounded-md bg-soft px-4 text-sm font-bold">
              My orders <span class="text-xl text-primary">:</span>
            </RouterLink>
            <RouterLink to="/account/addresses" class="flex h-13.5 items-center justify-between rounded-md bg-soft px-4 text-sm font-bold">
              Delivery addresses <span class="text-xl text-primary">:</span>
            </RouterLink>
          </div>
        </section>
      </div>
      <section v-if="recent" class="mt-6 rounded-2xl border bg-card p-6 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-bold">Recent order</h2>
          <RouterLink to="/account/orders?list=PAST" class="text-sm font-bold text-primary">View all orders →</RouterLink>
        </div>
        <div class="mt-5 flex flex-wrap items-center gap-5">
          <div>
            <p class="text-sm font-bold">{{ recent.reference }}</p>
            <p class="mt-1 text-xs text-muted-foreground">{{ recent.status }}</p>
          </div>
          <span class="inline-flex h-6.5 items-center rounded-full bg-soft px-3 text-xs font-bold text-primary">{{ recent.status }}</span>
          <p class="ml-auto text-sm font-bold">€{{ recent.totalTtc.toFixed(2) }} TTC</p>
        </div>
      </section>
    </template>
  </AccountLayout>
</template>
