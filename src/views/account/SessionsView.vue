<script setup lang="ts">
import { ref } from 'vue'
import SessionList from '@/components/account/SessionList.vue'
import AccountLayout from '@/layouts/AccountLayout.vue'

const sessionError = ref('')
</script>

<template>
  <AccountLayout>
    <h1 class="text-2xl font-bold">Sessions</h1>
    <p v-if="sessionError" class="mt-2 text-sm text-destructive">{{ sessionError }}</p>
    <SessionList class="mt-6" v-model:error="sessionError" />
  </AccountLayout>
</template>
