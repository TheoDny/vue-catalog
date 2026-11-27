<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { cancelUnpaidPreorder, getUnpaidPreorder, payUnpaidPreorder } from '@/api/checkout'
import { AccessState, accessCopy, PageSkeleton } from '@/components/states'
import { Button } from '@/components/ui/button'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { toastSuccess } from '@/lib/toasts'

const route = useRoute()
const router = useRouter()
const token = computed(() => String(route.params.token))
const query = useQuery({
  queryKey: computed(() => ['unpaid', token.value]),
  queryFn: () => getUnpaidPreorder(token.value),
  retry: false,
})

async function pay(): Promise<void> {
  await payUnpaidPreorder(token.value)
  toastSuccess('saved')
  await router.push('/')
}

async function cancel(): Promise<void> {
  await cancelUnpaidPreorder(token.value)
  await router.push('/')
}
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <PageSkeleton v-if="query.isPending" class="mx-auto max-w-lg px-4 py-8" />
    <AccessState v-else-if="query.isError" v-bind="accessCopy.notFound" />
    <main v-else class="mx-auto max-w-lg px-4 py-8">
      <h1 class="text-2xl font-bold">Pending PREORDER</h1>
      <p class="mt-2 text-sm text-muted-foreground">Pay (simulated) or cancel this unpaid order.</p>
      <div class="mt-6 flex gap-3">
        <Button type="button" @click="pay">Pay now</Button>
        <Button variant="outline" type="button" @click="cancel">Cancel PREORDER</Button>
      </div>
    </main>
  </div>
</template>
