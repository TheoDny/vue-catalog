<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { cancelOrder, getAccountOrder, payOrder } from '@/api/account'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { PageSkeleton } from '@/components/states'
import { toastSuccess } from '@/lib/toasts'
import { canConfirmPreorder } from '@/lib/staffCannotConfirm'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const session = useSessionStore()
const orderId = computed(() => String(route.params.orderId))
const order = useQuery({
  queryKey: computed(() => ['account-order', orderId.value]),
  queryFn: () => getAccountOrder(orderId.value),
})

async function pay(): Promise<void> {
  await payOrder(orderId.value)
  toastSuccess('saved')
  await order.refetch()
}

async function cancel(): Promise<void> {
  await cancelOrder(orderId.value, 'Cancelled by shopper')
  await order.refetch()
}
</script>

<template>
  <AccountLayout>
    <PageSkeleton v-if="order.isPending" />
    <template v-else-if="order.data">
      <h1 class="text-2xl font-bold">Order {{ (order.data as { reference?: string }).reference }}</h1>
      <p class="mt-2 text-muted-foreground">{{ (order.data as { status?: string }).status }}</p>
      <div v-if="canConfirmPreorder(session.isStaff, 1)" class="mt-6 flex gap-3">
        <Button type="button" @click="pay">Pay</Button>
        <Button variant="outline" type="button" @click="cancel">Cancel</Button>
      </div>
    </template>
  </AccountLayout>
</template>
