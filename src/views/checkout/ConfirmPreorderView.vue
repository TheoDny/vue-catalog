<script setup lang="ts">
import { useRouter } from 'vue-router'
import { createPreorder } from '@/api/checkout'
import { Button } from '@/components/ui/button'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { canConfirmPreorder } from '@/lib/staffCannotConfirm'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const router = useRouter()

async function confirm(): Promise<void> {
  const result = await createPreorder(
    session.isGuest ? { guestCart: guestCart.lines } : {},
  )
  guestCart.clear()
  if (result.unpaidToken) {
    await router.push(`/preorders/${result.unpaidToken}`)
    return
  }
  await router.push(`/account/orders/${result.id}`)
}
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <main class="mx-auto max-w-lg px-4 py-8">
      <h1 class="text-2xl font-bold">Confirm PREORDER</h1>
      <p class="mt-2 text-sm text-muted-foreground">This places an unpaid PREORDER. Payment is simulated later.</p>
      <Button v-if="canConfirmPreorder(session.isStaff, 1)" class="mt-6" type="button" @click="confirm">
        Confirm PREORDER
      </Button>
      <p v-else class="mt-6 text-sm">Staff cannot confirm a shopper PREORDER.</p>
    </main>
  </div>
</template>
