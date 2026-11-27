<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { requestPasswordReset } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import AuthSplitLayout from '@/layouts/AuthSplitLayout.vue'
import { forgotPasswordSuccessCopy } from '@/lib/forgotPassword'
import { forgotPasswordSchema } from '@/schemas/auth'

const done = ref(false)
const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(forgotPasswordSchema),
})
const [email, emailAttrs] = defineField('email')

const onSubmit = handleSubmit(async (values) => {
  await requestPasswordReset(values.email)
  done.value = true
})
</script>

<template>
  <AuthSplitLayout
    kicker="Account recovery"
    title="Forgot password"
    subtitle="We will email a 5-minute reset link."
    aside-title="Reset access"
  >
      <p v-if="done" class="text-sm">{{ forgotPasswordSuccessCopy }}</p>
      <form v-else class="space-y-4" @submit="onSubmit">
        <div>
          <Label for="email">Email</Label>
          <Input id="email" v-model="email" v-bind="emailAttrs" type="email" class="mt-1" />
          <p v-if="errors.email" class="mt-1 text-sm text-destructive">{{ errors.email }}</p>
        </div>
        <Button type="submit" class="w-full">Send reset link</Button>
      </form>
  </AuthSplitLayout>
</template>
