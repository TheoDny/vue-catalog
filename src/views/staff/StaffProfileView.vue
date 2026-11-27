<script setup lang="ts">
import StaffLayout from '@/layouts/StaffLayout.vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { staffCanEditEmail, staffIdentityFields } from '@/lib/staffProfile'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const identity = () => (session.me ? staffIdentityFields(session.me) : null)
</script>

<template>
  <StaffLayout>
    <h1 class="text-3xl font-bold">Staff profile</h1>
    <p class="mt-2 text-sm text-muted-foreground">Manage personal information, password, and active sessions</p>
    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
        </CardHeader>
        <CardContent class="space-y-4">
          <div v-if="identity()">
            <p class="text-xs font-bold">EMAIL — READ ONLY</p>
            <p class="mt-2 flex h-10 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
              {{ identity()?.email }}
            </p>
            <p class="mt-4 text-xs font-bold">ROLE — READ ONLY</p>
            <p class="mt-2 flex h-10 items-center rounded-md border bg-muted/40 px-3 text-sm text-muted-foreground">
              {{ identity()?.role }}
            </p>
          </div>
          <p v-if="!staffCanEditEmail()" class="text-xs text-muted-foreground">
            Staff email is set at invitation and cannot be changed here.
          </p>
        </CardContent>
      </Card>
    </div>
  </StaffLayout>
</template>
