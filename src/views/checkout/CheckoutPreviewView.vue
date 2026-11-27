<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { previewCheckout } from '@/api/checkout'
import ItemsAndTotals from '@/components/checkout/ItemsAndTotals.vue'
import { Button } from '@/components/ui/button'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { canConfirmPreorder } from '@/lib/staffCannotConfirm'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const preview = useQuery({
  queryKey: ['checkout-preview'],
  queryFn: () => previewCheckout(session.isGuest ? { guestCart: guestCart.lines } : {}),
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-3xl px-4 py-8">
      <h1 class="text-2xl font-bold">Order preview</h1>
      <ItemsAndTotals
        v-if="preview.data"
        class="mt-6"
        :lines="preview.data.lines"
        :total-ttc="preview.data.totalTtc"
      />
      <Button
        v-if="preview.data && canConfirmPreorder(session.isStaff, preview.data.lines.length)"
        class="mt-6"
        as-child
      >
        <RouterLink to="/checkout/confirm">Confirm PREORDER</RouterLink>
      </Button>
      <p v-else-if="session.isStaff" class="mt-6 text-sm text-muted-foreground">Staff cannot confirm a shopper PREORDER.</p>
    </main>
  </div>
</template>
