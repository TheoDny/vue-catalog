<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { confirmPasswordReset } from '@/api/auth'
import { ApiError } from '@/api/errors'
import { AccessState, accessCopy } from '@/components/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import StorefrontChrome from '@/layouts/StorefrontChrome.vue'
import { resetConfirmBody } from '@/lib/resetPassword'
import { toastSuccess } from '@/lib/toasts'
import { resetPasswordSchema } from '@/schemas/auth'

const route = useRoute()
const router = useRouter()
const expired = ref(false)
const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(resetPasswordSchema),
})
const [password, passwordAttrs] = defineField('password')
const [passwordConfirmation, passwordConfirmationAttrs] = defineField('passwordConfirmation')

const onSubmit = handleSubmit(async (values) => {
  const token = String(route.params.token ?? '')
  try {
    await confirmPasswordReset(resetConfirmBody(token, values.password, values.passwordConfirmation))
    toastSuccess('saved')
    await router.push('/login')
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      expired.value = true
      return
    }
    throw error
  }
})
</script>

<template>
  <div class="min-h-svh bg-page">
    <StorefrontChrome />
    <AccessState
      v-if="expired"
      v-bind="accessCopy.notFound"
      title="This page cannot be found"
      description="The 5-minute reset link was used or expired. Request a new link."
    >
      <template #action>
        <Button as-child>
          <RouterLink to="/login">Go to login</RouterLink>
        </Button>
      </template>
    </AccessState>
    <main v-else class="mx-auto mt-12 max-w-md rounded-xl border bg-card p-8">
      <h1 class="text-2xl font-bold">Reset password</h1>
      <form class="mt-6 space-y-4" @submit="onSubmit">
        <div>
          <Label for="password">New password</Label>
          <Input id="password" v-model="password" v-bind="passwordAttrs" type="password" class="mt-1" />
          <p v-if="errors.password" class="mt-1 text-sm text-destructive">{{ errors.password }}</p>
        </div>
        <div>
          <Label for="passwordConfirmation">Confirm password</Label>
          <Input id="passwordConfirmation" v-model="passwordConfirmation" v-bind="passwordConfirmationAttrs" type="password" class="mt-1" />
        </div>
        <Button type="submit" class="w-full">Update password</Button>
      </form>
    </main>
  </div>
</template>
