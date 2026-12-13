<script setup lang="ts">
import { useReactiveQuery } from '@/composables/useReactiveQuery'
import { computed, ref } from 'vue'
import { getMeSessions } from '@/api/account'
import SessionList from '@/components/account/SessionList.vue'
import AccountLayout from '@/layouts/AccountLayout.vue'

const sessionError = ref('')
const sessions = useReactiveQuery({ queryKey: ['me-sessions'], queryFn: getMeSessions })
const count = computed(() => sessions.data?.items.length ?? 0)
</script>

<template>
  <AccountLayout>
    <p class="text-xs text-muted-foreground">Home / My account / Active sessions</p>
    <h1 class="mt-2 text-[32px] font-extrabold">Active sessions</h1>
    <p class="mt-1 text-sm text-muted-foreground">Review where your account is signed in and revoke access you no longer recognize.</p>
    <p v-if="sessionError" class="mt-2 text-sm text-destructive">{{ sessionError }}</p>
    <section class="mt-6 flex items-center gap-4 rounded-2xl bg-hero-from px-8 py-5 text-white shadow">
      <div class="flex size-10.5 shrink-0 items-center justify-center rounded-md bg-black/20">⌂</div>
      <div class="flex-1">
        <h2 class="text-base font-bold">Your current session stays protected</h2>
        <p class="mt-1 text-sm text-white/80">Revoke is available only for other sessions. To end this session, use Log out in account navigation.</p>
      </div>
      <p class="shrink-0 text-xs font-bold uppercase tracking-wide text-gold">{{ count }} active sessions</p>
    </section>
    <div class="mt-5 flex flex-col gap-5">
      <SessionList v-model:error="sessionError" />
    </div>
  </AccountLayout>
</template>
