<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getOrderAccess } from '@/api/checkout'
import { AccessState, accessCopy, PageSkeleton } from '@/components/states'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'

const route = useRoute()
const token = computed(() => String(route.params.token))
const query = useQuery({
  queryKey: computed(() => ['order-access', token.value]),
  queryFn: () => getOrderAccess(token.value),
  retry: false,
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <PageSkeleton v-if="query.isPending" class="mx-auto max-w-lg px-4 py-8" />
    <AccessState v-else-if="query.isError" v-bind="accessCopy.notFound" />
    <main v-else-if="query.data" class="mx-auto max-w-lg px-4 py-8">
      <h1 class="text-2xl font-bold">Order</h1>
      <p class="mt-2 text-muted-foreground">Follow-up for a paid order. No login required.</p>
      <pre class="mt-4 overflow-auto rounded-lg bg-card p-4 text-xs">{{ JSON.stringify(query.data, null, 2) }}</pre>
    </main>
  </div>
</template>
