<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref, watch } from 'vue'
import { z } from 'zod'
import { emailField } from '@/schemas/email'
import { patchMe, patchMeEmail, patchPassword } from '@/api/account'
import { ApiError } from '@/api/errors'
import AccountLayout from '@/layouts/AccountLayout.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { shouldReloadMeOnConflict } from '@/lib/staff/profile/staffProfile'
import { toastFailure, toastSuccess } from '@/lib/toasts'
import { useSessionStore } from '@/stores/session'

const session = useSessionStore()
const emailError = ref<string | null>(null)
const profileError = ref<string | null>(null)
const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
})
const emailSchema = z.object({
  email: emailField,
  currentPassword: z.string().min(1),
})
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1),
    password: z.string().min(8),
    passwordConfirmation: z.string().min(1),
  })
  .refine((v) => v.password === v.passwordConfirmation, { path: ['passwordConfirmation'], message: 'Passwords do not match' })

const profile = useForm({ validationSchema: toTypedSchema(profileSchema) })
const emailForm = useForm({ validationSchema: toTypedSchema(emailSchema) })
const password = useForm({ validationSchema: toTypedSchema(passwordSchema) })
watch(
  () => session.me,
  (me) => {
    if (me) {
      profile.setValues({ firstName: me.firstName, lastName: me.lastName })
      emailForm.setValues({ email: me.email, currentPassword: '' })
    }
  },
  { immediate: true },
)

const saveProfile = profile.handleSubmit(async (values) => {
  if (!session.me) return
  profileError.value = null
  try {
    await patchMe({ ...values, version: session.me.version })
    await session.load()
    toastSuccess('profile-updated')
  } catch (cause) {
    if (shouldReloadMeOnConflict(cause)) await session.load()
    profileError.value = cause instanceof ApiError ? cause.message : 'Unable to save names.'
    toastFailure(cause, profileError.value)
  }
})
const saveEmail = emailForm.handleSubmit(async (values) => {
  if (!session.me) return
  emailError.value = null
  try {
    await patchMeEmail({ ...values, version: session.me.version })
    await session.load()
    toastSuccess('email-updated')
  } catch (cause) {
    if (cause instanceof ApiError) {
      emailError.value = cause.message
      if (cause.code === 'VERSION_CONFLICT') await session.load()
      toastFailure(cause, emailError.value)
      return
    }
    emailError.value = 'Unable to change email.'
    toastFailure(cause, emailError.value)
  }
})
const savePassword = password.handleSubmit(async (values) => {
  try {
    await patchPassword(values)
    toastSuccess('password-updated')
  } catch (cause) {
    toastFailure(cause, 'Unable to update password.')
  }
})
</script>

<template>
  <AccountLayout>
    <h1 class="text-[32px] font-extrabold">Account information</h1>
    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <form class="space-y-3 rounded-2xl border bg-card p-6" @submit="saveProfile">
        <h2 class="text-lg font-bold">Personal information</h2>
        <p v-if="profileError" class="text-sm text-destructive">{{ profileError }}</p>
        <Label>First name</Label>
        <Input v-model="profile.values.firstName" class="h-13.5" />
        <Label>Last name</Label>
        <Input v-model="profile.values.lastName" class="h-13.5" />
        <Button class="h-12 font-bold" type="submit">Save names</Button>
      </form>
      <form class="space-y-3 rounded-2xl border bg-card p-6" @submit="saveEmail">
        <h2 class="text-lg font-bold">Email</h2>
        <p v-if="emailError" class="text-sm text-destructive">{{ emailError }}</p>
        <Label>New email</Label>
        <Input v-model="emailForm.values.email" class="h-13.5" type="email" />
        <Label>Current password</Label>
        <Input v-model="emailForm.values.currentPassword" class="h-13.5" type="password" />
        <Button class="h-12 font-bold" type="submit">Change email</Button>
      </form>
      <form class="space-y-3 rounded-2xl border bg-card p-6 lg:col-span-2" @submit="savePassword">
        <h2 class="text-lg font-bold">Password</h2>
        <Input v-model="password.values.currentPassword" class="h-13.5" type="password" placeholder="Current password" />
        <Input v-model="password.values.password" class="h-13.5" type="password" placeholder="New password" />
        <Input v-model="password.values.passwordConfirmation" class="h-13.5" type="password" placeholder="Confirm password" />
        <Button class="h-12 font-bold" type="submit">Update password</Button>
      </form>
    </div>
  </AccountLayout>
</template>
