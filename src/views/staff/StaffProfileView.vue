<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { watch } from 'vue'
import { z } from 'zod'
import { patchMe } from '@/api/account'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  shouldReloadMeOnConflict,
  staffCanEditEmail,
  staffIdentityFields,
  staffNamePatch,
} from '@/lib/staffProfile'
import { toastSuccess } from '@/lib/toasts'
import StaffLayout from '@/layouts/StaffLayout.vue'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const identity = () => (session.me ? staffIdentityFields(session.me) : null)

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
})
const profile = useForm({ validationSchema: toTypedSchema(profileSchema) })
watch(
  () => session.me,
  (me) => {
    if (me) profile.setValues({ firstName: me.firstName, lastName: me.lastName })
  },
  { immediate: true },
)

const saveProfile = profile.handleSubmit(async (values) => {
  if (!session.me) return
  try {
    await patchMe(staffNamePatch(session.me, values.firstName, values.lastName))
    await session.load()
    toastSuccess('saved')
  } catch (error) {
    if (shouldReloadMeOnConflict(error)) {
      await session.load()
    }
    throw error
  }
})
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
        <CardContent>
          <form class="space-y-4" @submit="saveProfile">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <Label>First name</Label>
                <Input v-model="profile.values.firstName" class="mt-2" />
              </div>
              <div>
                <Label>Last name</Label>
                <Input v-model="profile.values.lastName" class="mt-2" />
              </div>
            </div>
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
            <Button class="ml-auto block" type="submit">Save information</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  </StaffLayout>
</template>
