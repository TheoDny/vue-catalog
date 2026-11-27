<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { watch } from 'vue'
import { z } from 'zod'
import { patchMe, patchPassword } from '@/api/account'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
})
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1),
    password: z.string().min(8),
    passwordConfirmation: z.string().min(1),
  })
  .refine((v) => v.password === v.passwordConfirmation, { path: ['passwordConfirmation'], message: 'Passwords do not match' })

const profile = useForm({ validationSchema: toTypedSchema(profileSchema) })
const password = useForm({ validationSchema: toTypedSchema(passwordSchema) })
watch(
  () => session.me,
  (me) => {
    if (me) profile.setValues({ firstName: me.firstName, lastName: me.lastName })
  },
  { immediate: true },
)

const saveProfile = profile.handleSubmit(async (values) => {
  if (!session.me) return
  await patchMe({ ...values, version: session.me.version })
  await session.load()
  toastSuccess('saved')
})
const savePassword = password.handleSubmit(async (values) => {
  await patchPassword(values)
  toastSuccess('saved')
})
</script>

<template>
  <AccountLayout>
    <h1 class="text-2xl font-bold">Account information</h1>
    <form class="mt-6 max-w-md space-y-3" @submit="saveProfile">
      <Label>First name</Label>
      <Input v-model="profile.values.firstName" />
      <Label>Last name</Label>
      <Input v-model="profile.values.lastName" />
      <Button type="submit">Save names</Button>
    </form>
    <form class="mt-10 max-w-md space-y-3" @submit="savePassword">
      <h2 class="font-semibold">Password</h2>
      <Input v-model="password.values.currentPassword" type="password" placeholder="Current password" />
      <Input v-model="password.values.password" type="password" placeholder="New password" />
      <Input v-model="password.values.passwordConfirmation" type="password" placeholder="Confirm password" />
      <Button type="submit">Update password</Button>
    </form>
  </AccountLayout>
</template>
