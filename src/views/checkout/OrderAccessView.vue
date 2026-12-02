<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getOrderAccess } from '@/api/checkout'
import OrderSnapshot from '@/components/account/OrderSnapshot.vue'
import { AccessState, accessCopy, PageSkeleton } from '@/components/states'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { staffStr, type StaffRow } from '@/lib/staff/_shared/staffRecord'

const route = useRoute()
const token = computed(() => String(route.params.token))
const query = useReactiveQuery({
  queryKey: computed(() => ['order-access', token.value]),
  queryFn: () => getOrderAccess(token.value),
  retry: false,
})
const row = computed(() => (query.data ?? {}) as StaffRow)
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <PageSkeleton v-if="query.isPending" class="mx-auto max-w-lg px-4 py-8" />
    <AccessState v-else-if="query.isError" v-bind="accessCopy.notFound" />
    <main v-else-if="query.data" class="mx-auto max-w-180 px-4 py-8">
      <p class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Order follow-up</p>
      <h1 class="mt-2 text-3xl font-bold">Order {{ staffStr(row, 'reference') }}</h1>
      <p class="mt-2 text-muted-foreground">{{ staffStr(row, 'status') }} · no login required.</p>
      <div class="mt-6 rounded-2xl border bg-card p-6">
        <OrderSnapshot :row="row" />
      </div>
    </main>
  </div>
</template>
