<script setup lang="ts">
import { getCart, validateGuestCart } from '@/api/cart'
import { createPreorder } from '@/api/checkout'
import { ApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import StorefrontLayout from '@/layouts/StorefrontLayout.vue'
import { applyValidatedCart } from '@/lib/cart/cartRevalidate'
import { confirmBlockedCopy, confirmLineIssues } from '@/lib/checkout/confirmRevalidate'
import { canConfirmPreorder } from '@/lib/staff/_shared/staffCannotConfirm'
import { toastAdjustments } from '@/lib/toasts'
import { useQueryClient } from '@tanstack/vue-query'
import { useCheckoutDraftStore } from '@/stores/checkoutDraft'
import { useGuestCartStore } from '@/stores/guestCart'
import { useSessionStore } from '@/stores/session'
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const session = useSessionStore()
const guestCart = useGuestCartStore()
const draft = useCheckoutDraftStore()
const router = useRouter()
const queryClient = useQueryClient()
const banner = ref<string | null>(null)
const existingOrderId = ref<string | null>(null)

async function confirm(): Promise<void> {
  banner.value = null
  existingOrderId.value = null
  if (!draft.request) {
    banner.value = 'Open the order preview first.'
    return
  }
  const requested = draft.request.lines
  const validated = session.isGuest ? await validateGuestCart(guestCart.lines) : await getCart()
  if (validated.adjustments?.length) toastAdjustments(validated.adjustments)
  if (session.isGuest) guestCart.lines = applyValidatedCart(guestCart.lines, validated)
  const issues = confirmLineIssues(requested, validated)
  if (issues.length) {
    banner.value = `${confirmBlockedCopy(issues)} Nothing was sent. Return to the cart to review the selected lines.`
    return
  }
  try {
    const result = await createPreorder(draft.request)
    guestCart.removeMany(requested.map((line) => line.productId))
    draft.clear()
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['cart'] }),
      queryClient.invalidateQueries({ queryKey: ['checkout-cart'] }),
      queryClient.invalidateQueries({ queryKey: ['cart-page'] }),
    ])
    const unpaid = typeof result.unpaidToken === 'string' ? result.unpaidToken : null
    const id = typeof result.id === 'string' ? result.id : null
    if (unpaid) {
      await router.push(`/preorders/${unpaid}`)
      return
    }
    if (id) {
      await router.push(`/account/orders/${id}`)
    }
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.code === 'EMAIL_IS_CUSTOMER') {
        banner.value = 'This email already has a Customer account. Log in to continue.'
        return
      }
      if (error.code === 'EMAIL_IS_STAFF') {
        banner.value = 'Staff cannot create a shopper order.'
        return
      }
      if (error.code === 'PREORDER_EXISTS') {
        existingOrderId.value = String(error.details.orderId ?? '')
        banner.value = 'You already have a pending PREORDER.'
        return
      }
      banner.value = error.message
      return
    }
    banner.value = 'Unable to confirm this PREORDER.'
  }
}
</script>

<template>
  <StorefrontLayout>
    <main class="mx-auto max-w-lg px-4 py-10">
      <div class="rounded-2xl border bg-card p-8 shadow-sm">
        <h1 class="text-3xl font-bold">Confirm PREORDER</h1>
        <p class="mt-2 text-sm text-muted-foreground">This places an unpaid PREORDER. Payment happens on the next page.</p>
        <p v-if="banner" class="mt-4 rounded-md border border-gold bg-[#fff1d7] px-4 py-3 text-sm">
          {{ banner }}
          <RouterLink v-if="existingOrderId" class="mt-2 block font-bold text-primary" :to="`/account/orders/${existingOrderId}`">
            Open pending order
          </RouterLink>
        </p>
        <Button
          v-if="canConfirmPreorder(session.isStaff, draft.request?.lines.length ?? 0)"
          class="mt-6 h-12 w-full font-bold"
          type="button"
          @click="confirm"
        >
          Confirm and create PREORDER
        </Button>
        <p v-else class="mt-6 text-sm">A staff account cannot create a Customer order.</p>
        <Button class="mt-3 w-full" variant="outline" as-child>
          <RouterLink to="/checkout">Back to preview</RouterLink>
        </Button>
      </div>
    </main>
  </StorefrontLayout>
</template>
