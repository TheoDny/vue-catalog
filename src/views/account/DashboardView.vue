<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { RouterLink } from 'vue-router'
import { getOverview } from '@/api/account'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { PageSkeleton } from '@/components/states'

const overview = useQuery({ queryKey: ['account-overview'], queryFn: getOverview })
</script>

<template>
  <AccountLayout>
    <PageSkeleton v-if="overview.isPending" />
    <template v-else-if="overview.data">
      <p class="text-xs text-muted-foreground">Home / My account</p>
      <h1 class="mt-2 text-[32px] font-extrabold">Hello, {{ overview.data.firstName }}</h1>
      <p class="mt-1 text-sm text-muted-foreground">Here is what is happening with your account.</p>
      <div class="mt-6 flex gap-3">
        <Button as-child><RouterLink to="/account/orders">Orders</RouterLink></Button>
        <Button variant="outline" as-child><RouterLink to="/catalog">Continue shopping</RouterLink></Button>
      </div>
    </template>
  </AccountLayout>
</template>
