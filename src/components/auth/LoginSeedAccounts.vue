<script setup lang="ts">
import { loginSeedValue, readLoginSeedEnv, SEED_USER_EMAILS } from '@/lib/auth/loginSeedAccounts'

const seedEnv = readLoginSeedEnv()
</script>

<template>
  <div class="rounded-[18px] bg-white/10 px-6 py-4 text-sm">
    <p class="font-bold text-gold">Seed accounts</p>
    <p class="mt-1 text-xs text-white/70">The database is reset weekly.</p>
    <p class="mt-3 break-all font-mono text-xs">{{ loginSeedValue(seedEnv.adminEmail) }}</p>
    <p class="mt-0.5 break-all font-mono text-xs text-white/80">{{ loginSeedValue(seedEnv.adminPassword) }}</p>
    <ul class="mt-3 space-y-0.5 font-mono text-xs">
      <li v-for="email in SEED_USER_EMAILS" :key="email">{{ email }}</li>
    </ul>
    <p class="mt-1.5 break-all font-mono text-xs text-white/80">{{ loginSeedValue(seedEnv.seedPassword) }}</p>
  </div>
</template>
